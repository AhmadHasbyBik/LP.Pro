<?php

namespace App\Http\Controllers;

use App\Support\SiteContent;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Satu-satunya halaman publik. Semua konten dari cache SiteContent.
     */
    public function __invoke(): Response
    {
        $content = SiteContent::get();
        unset($content['seo']);

        return Inertia::render('home', $content);
    }
}
