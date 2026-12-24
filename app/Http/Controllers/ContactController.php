<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Mail\NewContactMessage;
use App\Models\ContactMessage;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class ContactController extends Controller
{
    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        $data = $request->safe()->only(['name', 'whatsapp', 'email', 'service', 'message']);

        $message = ContactMessage::query()->create([
            ...$data,
            'ip_address' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
        ]);

        $recipient = SiteSetting::current()->notification_email
            ?: SiteSetting::current()->email
            ?: config('mail.from.address');

        try {
            // Dikirim lewat antrean (queue database), diproses oleh cron schedule:run.
            Mail::to($recipient)->queue(new NewContactMessage($message));
        } catch (Throwable $e) {
            Log::error('Gagal mengantrekan email notifikasi kontak', ['error' => $e->getMessage()]);
        }

        return back()->with('contact', 'sent');
    }
}
