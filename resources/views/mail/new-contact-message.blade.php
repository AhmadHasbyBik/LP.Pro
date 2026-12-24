<x-mail::message>
# Pesan baru dari situs

**{{ $msg->name }}** mengirim pesan lewat formulir kontak.

<x-mail::table>
| | |
|:--|:--|
| WhatsApp | {{ $msg->whatsapp }} |
@if ($msg->email)
| Email | {{ $msg->email }} |
@endif
| Tipe unit | {{ $msg->service ?: '—' }} |
| Waktu | {{ $msg->created_at?->timezone(config('app.timezone'))->format('d M Y, H:i') }} |
</x-mail::table>

<x-mail::panel>
{{ $msg->message }}
</x-mail::panel>

@if ($whatsappUrl)
<x-mail::button :url="$whatsappUrl" color="success">
Balas via WhatsApp
</x-mail::button>
@endif

[Buka di panel admin]({{ $adminUrl }})

Salam,<br>
{{ config('app.name') }}
</x-mail::message>
