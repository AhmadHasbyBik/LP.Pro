<?php

namespace App\Mail;

use App\Models\ContactMessage;
use App\Models\SiteSetting;
use App\Support\Lokal;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewContactMessage extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(public ContactMessage $contactMessage) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: __('Pesan baru dari ').$this->contactMessage->name.' — '.SiteSetting::current()->site_name,
            replyTo: $this->contactMessage->email ? [$this->contactMessage->email] : [],
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.new-contact-message', with: [
            'msg' => $this->contactMessage,
            'whatsappUrl' => Lokal::inggris() && blank(SiteSetting::current()->whatsapp)
                ? null
                : $this->contactMessage->whatsappReplyUrl(SiteSetting::current()->site_name),
            'adminUrl' => url('/admin/contact-messages'),
        ]);
    }
}
