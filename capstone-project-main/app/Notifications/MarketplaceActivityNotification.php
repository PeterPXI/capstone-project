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
        public array $parameters = [],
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
            'body' => strtr($this->body, array_combine(
                array_map(fn (string $key) => ':'.$key, array_keys($this->parameters)),
                array_values($this->parameters),
            )),
            'bodyTemplate' => $this->body,
            'parameters' => $this->parameters,
            'url' => $this->url,
        ];
    }

    public static function localizedData(array $data): array
    {
        if (! isset($data['bodyTemplate'])) {
            $data = self::withLegacyTemplate($data);
        }
        $parameters = $data['parameters'] ?? [];
        if (isset($parameters['status'])) {
            $parameters['status'] = __($parameters['status']);
        }

        return [
            ...$data,
            'title' => __($data['title'] ?? 'DealExit update'),
            'body' => isset($data['bodyTemplate'])
                ? __($data['bodyTemplate'], $parameters)
                : __($data['body'] ?? ''),
        ];
    }

    private static function withLegacyTemplate(array $data): array
    {
        $body = $data['body'] ?? '';
        $patterns = match ($data['activity'] ?? '') {
            'message_received' => [
                '/^(?<name>.+) sent you a message about (?<listing>.+)\.$/s' => ':name sent you a message about :listing.',
            ],
            'listing_approved' => [
                '/^(?<listing>.+) is now published in the marketplace\.$/s' => ':listing is now published in the marketplace.',
            ],
            'listing_changes_requested' => [
                '/^Review notes were added to (?<listing>.+)\.$/s' => 'Review notes were added to :listing.',
            ],
            'listing_paused' => [
                '/^(?<listing>.+) was paused\. Review details are available in your seller workspace\.$/s' => ':listing was paused. Review details are available in your seller workspace.',
            ],
            'deal_updated' => [
                '/^The deal for (?<listing>.+) moved to (?<status>in_progress|due_diligence|agreement|closing|completed|cancelled)\.$/s' => 'The deal for :listing moved to :status.',
            ],
            'offer_received' => [
                '/^A buyer sent an offer for (?<listing>.+)\.$/s' => 'A buyer sent an offer for :listing.',
            ],
            'offer_updated' => [
                '/^The offer for (?<listing>.+) was accepted\.$/s' => 'The offer for :listing was accepted.',
                '/^The offer for (?<listing>.+) was rejected\.$/s' => 'The offer for :listing was rejected.',
                '/^The offer for (?<listing>.+) was countered\.$/s' => 'A counteroffer was sent for :listing.',
            ],
            'deal_task' => [
                '/^A task was added to (?<listing>.+)\.$/s' => 'A task was added to :listing.',
                '/^A task on (?<listing>.+) was marked (?<status>open|in_progress|completed)\.$/s' => 'A task on :listing was marked :status.',
            ],
            'deal_document' => [
                '/^A document was shared in the deal for (?<listing>.+)\.$/s' => 'A document was shared in the deal for :listing.',
            ],
            default => [],
        };
        foreach ($patterns as $pattern => $template) {
            if (preg_match($pattern, $body, $matches)) {
                $data['bodyTemplate'] = $template;
                $data['parameters'] = array_filter($matches, fn ($key) => is_string($key), ARRAY_FILTER_USE_KEY);
                break;
            }
        }

        return $data;
    }
}
