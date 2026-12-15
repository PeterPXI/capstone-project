<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Mail\Transport\ArrayTransport;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mime\Email;
use Tests\TestCase;

class EmailLoginOtpDeliveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_rendered_email_code_signs_in_each_database_account_regardless_of_email_provider(): void
    {
        config([
            'mail.default' => 'array',
            'mail.from.address' => 'site-sender@gmail.com',
        ]);
        $transport = Mail::mailer()->getSymfonyTransport();
        $this->assertInstanceOf(ArrayTransport::class, $transport);

        foreach (['registered-buyer@gmail.com', 'registered-seller@outlook.com'] as $index => $address) {
            $user = User::factory()->unverified()->create(['email' => $address]);

            $this->post('/forgot-password', ['email' => $address])
                ->assertSessionHasNoErrors()
                ->assertRedirect(route('password.otp'));
            $this->assertGuest();
            $this->assertCount($index + 1, $transport->messages());

            $email = $transport->messages()->last()->getOriginalMessage();
            $this->assertInstanceOf(Email::class, $email);
            $this->assertSame([$address], array_map(fn ($recipient) => $recipient->getAddress(), $email->getTo()));
            $this->assertSame('site-sender@gmail.com', $email->getFrom()[0]->getAddress());
            $otp = $this->codeFromEmail($email);

            $this->post('/forgot-password/otp', ['otp' => $otp])
                ->assertSessionHasNoErrors()
                ->assertRedirect('/dashboard');
            $this->assertAuthenticatedAs($user);
            $this->assertTrue($user->fresh()->hasVerifiedEmail());

            $this->post('/logout')->assertRedirect('/');
            $this->assertGuest();
        }
    }

    public function test_codes_delivered_to_different_accounts_cannot_be_interchanged(): void
    {
        config(['mail.default' => 'array']);
        $transport = Mail::mailer()->getSymfonyTransport();
        $first = User::factory()->create(['email' => 'first-account@gmail.com']);
        $second = User::factory()->create(['email' => 'second-account@outlook.com']);

        $this->post('/forgot-password', ['email' => $first->email])->assertSessionHasNoErrors();
        $firstPending = session('login_otp');
        $firstCode = $this->codeFromEmail($transport->messages()->last()->getOriginalMessage());

        $this->post('/forgot-password', ['email' => $second->email])->assertSessionHasNoErrors();
        $secondPending = session('login_otp');
        $secondCode = $this->codeFromEmail($transport->messages()->last()->getOriginalMessage());

        // Independently generated six-digit codes can occasionally be identical.
        $wrongCode = $firstCode !== $secondCode
            ? $secondCode
            : ($firstCode === '000000' ? '111111' : '000000');

        $this->withSession(['login_otp' => $firstPending])
            ->post('/forgot-password/otp', ['otp' => $wrongCode])
            ->assertSessionHasErrors('otp');
        $this->assertGuest();

        $this->post('/forgot-password/otp', ['otp' => $firstCode])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($first);
        $this->post('/logout')->assertRedirect('/');

        $this->withSession(['login_otp' => $secondPending])
            ->post('/forgot-password/otp', ['otp' => $secondCode])->assertSessionHasNoErrors();
        $this->assertAuthenticatedAs($second);
    }

    private function codeFromEmail(Email $email): string
    {
        $matched = preg_match('/\*\*([0-9]{6})\*\*/', $email->getTextBody() ?? '', $matches);
        $this->assertSame(1, $matched, 'The email must contain a visible six-digit code.');
        $this->assertStringContainsString('>'.$matches[1].'</strong>', $email->getHtmlBody() ?? '');

        return $matches[1];
    }
}
