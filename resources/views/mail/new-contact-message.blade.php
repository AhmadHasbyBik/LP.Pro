<x-mail::message>
# {{ __('Pesan baru dari situs') }}

**{{ $msg->name }}** {{ __('mengirim pesan lewat formulir kontak.') }}

<x-mail::table>
| | |
|:--|:--|
| {{ __('WhatsApp') }} | {{ $msg->whatsapp }} |
@if ($msg->email)
| Email | {{ $msg->email }} |
@endif
| {{ __('Perawatan') }} | {{ $msg->service ?: '—' }} |
| {{ __('Waktu') }} | {{ $msg->created_at?->timezone(config('app.timezone'))->format(\App\Support\Lokal::polaWaktu()) }} |
</x-mail::table>

<x-mail::panel>
{{ $msg->message }}
</x-mail::panel>

@if ($whatsappUrl)
<x-mail::button :url="$whatsappUrl" color="success">
{{ __('Balas via WhatsApp') }}
</x-mail::button>
@endif

[{{ __('Buka di panel admin') }}]({{ $adminUrl }})

{{ __('Salam') }},<br>
{{ config('app.name') }}
</x-mail::message>
