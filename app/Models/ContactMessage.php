<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    protected $fillable = ['name', 'whatsapp', 'email', 'service', 'message', 'is_read', 'read_at', 'ip_address', 'user_agent'];

    protected function casts(): array
    {
        return ['is_read' => 'boolean', 'read_at' => 'datetime'];
    }

    public function markAsRead(): void
    {
        if (! $this->is_read) {
            $this->forceFill(['is_read' => true, 'read_at' => now()])->save();
        }
    }

    public function markAsUnread(): void
    {
        $this->forceFill(['is_read' => false, 'read_at' => null])->save();
    }

    public static function unreadCount(): int
    {
        return static::query()->where('is_read', false)->count();
    }

    public function whatsappReplyUrl(?string $siteName = null): ?string
    {
        $number = SiteSetting::normalizePhone($this->whatsapp);

        if (! $number) {
            return null;
        }

        $text = __('Halo :nama, terima kasih sudah menghubungi :situs.', ['nama' => $this->name, 'situs' => $siteName ?: config('app.name')]);
        if ($this->service) {
            $text .= __(' Kami ingin menindaklanjuti pertanyaan Anda tentang :layanan.', ['layanan' => $this->service]);
        }

        return 'https://wa.me/'.$number.'?text='.rawurlencode($text);
    }
}
