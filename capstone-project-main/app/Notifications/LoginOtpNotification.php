<?php

namespace App\Notifications;

use App\Services\EmailLoginOtp;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LoginOtpNotification extends Notification
{
    public function __construct(public string $otp) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(__('otp.subject'))
            ->line(__('otp.mail_intro'))
            ->line('**'.$this->otp.'**')
            ->line(__('otp.mail_expiry', ['minutes' => EmailLoginOtp::EXPIRE_MINUTES]))
            ->line(__('otp.mail_ignore'));
    }
}
