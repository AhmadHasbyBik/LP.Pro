<?php

/*
| Akun admin awal. Diisi lewat .env (JANGAN ditulis di kode):
|   ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD
| Dipakai oleh `php artisan db:seed`.
*/
return [
    'name' => env('ADMIN_NAME', 'Admin'),
    'email' => env('ADMIN_EMAIL'),
    'password' => env('ADMIN_PASSWORD'),
];
