<?php

namespace Tests\Feature;

use App\Models\BusinessListing;
use App\Models\Deal;
use App\Models\DealEvent;
use App\Models\ListingReport;
use App\Models\User;
use App\Notifications\MarketplaceActivityNotification;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LanguageTest extends TestCase
{
    use RefreshDatabase;

    public function test_first_visit_exposes_the_language_choice_and_defaults_to_english(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertSee('<html lang="en" dir="ltr">', false)
            ->assertHeader('Content-Language', 'en')
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en')->where('localeChosen', false));
    }

    public function test_guest_can_choose_arabic_and_receive_a_persistent_cookie(): void
    {
        $response = $this->postJson('/language', ['locale' => 'ar'])
            ->assertNoContent()
            ->assertSessionHas('locale', 'ar')
            ->assertCookie('dealexit_locale', 'ar')
            ->assertHeader('Content-Language', 'ar');

        $cookie = $response->getCookie('dealexit_locale');
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('lax', $cookie->getSameSite());
        $this->assertGreaterThan(now()->addMonths(11)->timestamp, $cookie->getExpiresTime());

        $this->withCookie('dealexit_locale', 'ar')->get('/login')
            ->assertSee('<html lang="ar" dir="rtl">', false)
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('localeChosen', true));
    }

    public function test_language_cookie_survives_login_logout_and_session_invalidation(): void
    {
        $user = User::factory()->create();
        $this->postJson('/language', ['locale' => 'ar'])->assertNoContent();
        $this->withCookie('dealexit_locale', 'ar');

        $this->post('/login', ['email' => $user->email, 'password' => 'password'])->assertRedirect('/dashboard');
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('localeChosen', true));
        $this->post('/logout')->assertRedirect('/');
        $this->assertGuest();
        $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('localeChosen', true));

        $this->postJson('/language', ['locale' => 'en'])->assertNoContent()->assertCookie('dealexit_locale', 'en');
        $this->withCookie('dealexit_locale', 'en')->get('/login')
            ->assertSee('<html lang="en" dir="ltr">', false)
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en')->where('localeChosen', true));
    }

    public function test_invalid_language_does_not_replace_the_saved_choice(): void
    {
        $this->withSession(['locale' => 'ar'])->postJson('/language', ['locale' => 'fr'])
            ->assertUnprocessable()->assertJsonValidationErrors('locale')->assertSessionHas('locale', 'ar')
            ->assertCookieMissing('dealexit_locale');
        $this->postJson('/language', ['locale' => ['ar']])->assertUnprocessable()->assertJsonValidationErrors('locale');
    }

    public function test_invalid_cookie_uses_a_valid_session_choice_or_the_default(): void
    {
        $this->withCookie('dealexit_locale', 'unsupported')->withSession(['locale' => 'ar'])->get('/login')
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'ar')->where('localeChosen', true));
        $this->withSession(['locale' => 'unsupported'])->get('/login')
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'en')->where('localeChosen', false));
    }

    public function test_validation_and_authentication_errors_follow_the_selected_language(): void
    {
        $this->withCredentials()->withCookie('dealexit_locale', 'ar')->postJson('/login', [])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'حقل البريد الإلكتروني مطلوب.');

        $user = User::factory()->create();
        $this->postJson('/login', ['email' => $user->email, 'password' => 'incorrect'])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'بيانات تسجيل الدخول غير صحيحة.');

        $this->withCookie('dealexit_locale', 'en')->postJson('/login', [])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'The email field is required.');
    }

    public function test_password_reset_and_verification_mail_use_arabic_translations(): void
    {
        $this->withCredentials()->withCookie('dealexit_locale', 'ar')->get('/login');
        $user = User::factory()->create();
        $verification = (new VerifyEmail)->toMail($user);
        $reset = (new ResetPassword('token'))->toMail($user);

        $this->assertSame('تأكيد البريد الإلكتروني', $verification->subject);
        $this->assertSame('إشعار إعادة تعيين كلمة المرور', $reset->subject);
        $this->postJson('/reset-password', [
            'email' => $user->email, 'token' => 'invalid', 'password' => 'new-password', 'password_confirmation' => 'new-password',
        ])->assertUnprocessable()->assertJsonPath('errors.email.0', 'رابط إعادة تعيين كلمة المرور غير صالح أو انتهت صلاحيته.');
    }

    public function test_saved_notifications_are_localized_when_read_without_changing_user_content(): void
    {
        $user = User::factory()->create();
        $user->notify(new MarketplaceActivityNotification(
            'message_received', 'New message', ':name sent you a message about :listing.', '/conversations/1',
            ['name' => 'Alice', 'listing' => 'Cairo Café'],
        ));

        $this->actingAs($user)->withCookie('dealexit_locale', 'ar')->get('/dashboard')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.items.0.title', 'رسالة جديدة')
                ->where('notifications.items.0.body', 'أرسل إليك Alice رسالة عن Cairo Café.'));
        $this->get('/notifications')->assertInertia(fn (Assert $page) => $page
            ->where('notifications.0.body', 'أرسل إليك Alice رسالة عن Cairo Café.'));
        $this->withCookie('dealexit_locale', 'en')->get('/notifications')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.0.title', 'New message')
                ->where('notifications.0.body', 'Alice sent you a message about Cairo Café.'));

        $this->assertSame('Alice sent you a message about Cairo Café.', $user->notifications()->first()->data['body']);
    }

    public function test_legacy_notifications_and_system_deal_events_can_be_read_in_arabic(): void
    {
        $this->withCookie('dealexit_locale', 'ar')->get('/login');
        $legacy = MarketplaceActivityNotification::localizedData([
            'activity' => 'deal_updated', 'title' => 'Deal progress updated',
            'body' => 'The deal for Cairo Café moved to due_diligence.',
        ]);
        $this->assertSame('انتقلت صفقة Cairo Café إلى حالة الفحص النافي للجهالة.', $legacy['body']);

        $event = new DealEvent(['status' => 'task_created', 'summary' => 'A shared task was added: Review lease']);
        $this->assertSame('أُضيفت مهمة مشتركة: Review lease', $event->localizedSummary());
        $custom = new DealEvent(['status' => 'due_diligence', 'summary' => 'The owner asked to postpone this step.']);
        $this->assertSame($custom->summary, $custom->localizedSummary());
    }

    public function test_backend_success_messages_follow_the_selected_language(): void
    {
        $user = User::factory()->create(['is_buyer' => true]);
        $this->actingAs($user)->withCookie('dealexit_locale', 'ar')
            ->post('/saved-searches', ['name' => 'Cairo opportunities', 'criteria' => []])
            ->assertRedirect()->assertSessionHas('success', 'تم حفظ البحث في حسابك.');
    }

    public function test_task_status_notifications_follow_the_readers_language(): void
    {
        $buyer = User::factory()->create();
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $this->listingFor($seller);
        $offer = $listing->offers()->create([
            'buyer_id' => $buyer->id, 'seller_id' => $seller->id,
            'amount' => 80000, 'currency_code' => 'USD', 'status' => 'accepted',
        ]);
        $deal = Deal::create([
            'offer_id' => $offer->id, 'business_listing_id' => $listing->id,
            'buyer_id' => $buyer->id, 'seller_id' => $seller->id,
            'agreed_amount' => 80000, 'currency_code' => 'USD', 'status' => 'in_progress',
        ]);
        $task = $deal->tasks()->create(['created_by' => $buyer->id, 'title' => 'Review lease', 'status' => 'open']);

        $this->actingAs($buyer)->patch(route('deals.tasks.update', [$deal, $task]), ['status' => 'completed'])->assertRedirect();
        $this->assertSame(['listing' => 'Cairo Café', 'status' => 'completed'], $seller->notifications()->first()->data['parameters']);
        $this->actingAs($seller)->withCookie('dealexit_locale', 'ar')->get('/notifications')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.0.title', 'تم تحديث مهمة للصفقة')
                ->where('notifications.0.body', 'تم تحديد حالة مهمة في Cairo Café إلى مكتملة.'));
        $this->withCookie('dealexit_locale', 'en')->get('/notifications')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.0.title', 'A deal task changed')
                ->where('notifications.0.body', 'A task on Cairo Café was marked completed.'));
    }

    public function test_paused_listing_notifications_follow_the_readers_language(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $seller = User::factory()->create(['is_seller' => true]);
        $listing = $this->listingFor($seller);
        $report = ListingReport::create([
            'business_listing_id' => $listing->id, 'reporter_id' => $admin->id,
            'reason_code' => 'misleading', 'status' => 'open',
        ]);

        $this->actingAs($admin)->patch(route('admin.reports.resolve', $report), [
            'status' => 'resolved', 'resolution' => 'Please correct the listing details.', 'unpublish_listing' => true,
        ])->assertRedirect();
        $this->assertSame(['listing' => 'Cairo Café'], $seller->notifications()->first()->data['parameters']);
        $this->actingAs($seller)->withCookie('dealexit_locale', 'ar')->get('/notifications')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.0.title', 'تم إيقاف الإعلان بعد المراجعة')
                ->where('notifications.0.body', 'تم إيقاف Cairo Café. تتوفر تفاصيل المراجعة في مساحة عمل البائع.'));
        $this->withCookie('dealexit_locale', 'en')->get('/notifications')
            ->assertInertia(fn (Assert $page) => $page
                ->where('notifications.0.title', 'Listing paused after review')
                ->where('notifications.0.body', 'Cairo Café was paused. Review details are available in your seller workspace.'));
    }

    public function test_legacy_task_status_and_paused_listing_notifications_are_localized(): void
    {
        $this->withCookie('dealexit_locale', 'ar')->get('/login');
        $task = MarketplaceActivityNotification::localizedData([
            'activity' => 'deal_task', 'title' => 'A deal task changed',
            'body' => 'A task on Cairo Café was marked in_progress.',
        ]);
        $paused = MarketplaceActivityNotification::localizedData([
            'activity' => 'listing_paused', 'title' => 'Listing paused after review',
            'body' => 'Cairo Café was paused. Review details are available in your seller workspace.',
        ]);
        $this->assertSame('تم تحديد حالة مهمة في Cairo Café إلى قيد التنفيذ.', $task['body']);
        $this->assertSame('تم إيقاف Cairo Café. تتوفر تفاصيل المراجعة في مساحة عمل البائع.', $paused['body']);

        $this->withCookie('dealexit_locale', 'en')->get('/login');
        $this->assertSame('A task on Cairo Café was marked in_progress.', MarketplaceActivityNotification::localizedData($task)['body']);
        $this->assertSame('Cairo Café was paused. Review details are available in your seller workspace.', MarketplaceActivityNotification::localizedData($paused)['body']);
    }

    private function listingFor(User $seller): BusinessListing
    {
        return $seller->businessListings()->create([
            'title' => 'Cairo Café', 'slug' => 'language-notification-cafe',
            'description' => 'An example listing for language notification tests.',
            'city' => 'Cairo', 'country_code' => 'EG', 'asking_price' => 90000,
            'currency_code' => 'USD', 'status' => 'published', 'published_at' => now()->subMinute(),
        ]);
    }
}
