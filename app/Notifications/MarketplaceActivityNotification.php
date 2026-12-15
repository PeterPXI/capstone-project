<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class MarketplaceActivityNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $activity,
        public string $title,
        public string $body,
        public string $url,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'activity' => $this->activity,
            'title' => $this->title,
            'body' => $this->body,
            'url' => $this->url,
        ];
    }
}
