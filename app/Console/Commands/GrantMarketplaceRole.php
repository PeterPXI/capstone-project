<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class GrantMarketplaceRole extends Command
{
    protected $signature = 'dealexit:grant-role {email : Email address of the existing account} {role : buyer, seller, or admin}';

    protected $description = 'Grant a marketplace role to an existing user';

    public function handle(): int
    {
        $role = $this->argument('role');
        if (! in_array($role, ['buyer', 'seller', 'admin'], true)) {
            $this->error('Role must be buyer, seller, or admin.');

            return self::INVALID;
        }

        $user = User::query()->where('email', strtolower($this->argument('email')))->first();
        if (! $user) {
            $this->error('No account with that email address was found.');

            return self::FAILURE;
        }

        if ($role === 'buyer' || $role === 'admin') {
            $user->is_buyer = true;
            $user->buyerProfile()->firstOrCreate();
        }

        if ($role === 'seller') {
            $user->is_seller = true;
            $user->sellerProfile()->firstOrCreate();
        }

        if ($role === 'admin') {
            $user->is_admin = true;
        }

        $user->save();
        $this->info("The {$role} role is active for {$user->email}.");

        return self::SUCCESS;
    }
}
