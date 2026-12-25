<?php

/*
| Dipakai pada edisi Inggris (APP_LOCALE=en). Edisi Indonesia selalu memakai Rupiah.
*/
return [
    'simbol_uang' => env('SITE_CURRENCY_SYMBOL', '$'),
    'kode_uang' => env('SITE_CURRENCY', 'USD'),
    'negara' => env('SITE_COUNTRY', 'US'),
];
