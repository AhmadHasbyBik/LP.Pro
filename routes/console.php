<?php

use Illuminate\Support\Facades\Schedule;

/*
| Hosting cPanel tidak punya proses queue worker permanen.
| Cron cPanel memanggil `schedule:run` tiap menit, lalu jadwal di bawah
| memproses antrean email (queue driver database) sampai kosong.
*/
Schedule::command('queue:work --stop-when-empty --tries=3 --max-time=50')
    ->everyMinute()
    ->withoutOverlapping(5);

Schedule::command('queue:prune-failed --hours=168')->daily();
