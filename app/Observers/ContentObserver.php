<?php

namespace App\Observers;

use App\Support\SiteContent;
use Illuminate\Database\Eloquent\Model;

/**
 * Bersihkan cache halaman publik setiap kali admin menyimpan/menghapus konten.
 */
class ContentObserver
{
    public function saved(Model $model): void
    {
        SiteContent::flush();
    }

    public function deleted(Model $model): void
    {
        SiteContent::flush();
    }
}
