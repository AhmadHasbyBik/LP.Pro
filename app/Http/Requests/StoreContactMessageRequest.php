<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name')),
            'whatsapp' => preg_replace('/[^\d+]/', '', (string) $this->input('whatsapp')),
            'email' => trim((string) $this->input('email')) ?: null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'whatsapp' => ['required', 'string', 'regex:/^(\+?62|0)8\d{7,12}$/'],
            'email' => ['nullable', 'email', 'max:120'],
            'service' => ['nullable', 'string', 'max:120'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
            // Honeypot: kolom tersembunyi yang hanya diisi bot.
            'website' => ['nullable', 'max:0'],
            // Formulir yang dikirim < 2 detik setelah dimuat hampir pasti bot.
            'started_at' => ['nullable', 'integer'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $started = (int) $this->input('started_at');
                if ($started > 0 && (now()->getTimestampMs() - $started) < 2000) {
                    $validator->errors()->add('message', 'Mohon tunggu sebentar sebelum mengirim.');
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi.',
            'name.min' => 'Nama minimal 2 huruf.',
            'name.max' => 'Nama terlalu panjang.',
            'whatsapp.required' => 'Nomor WhatsApp wajib diisi.',
            'whatsapp.regex' => 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.',
            'email.email' => 'Format email tidak valid.',
            'message.required' => 'Ceritakan sedikit kebutuhan Anda.',
            'message.min' => 'Pesan minimal 10 karakter.',
            'message.max' => 'Pesan maksimal 2.000 karakter.',
            'website.max' => 'Permintaan ditolak.',
        ];
    }
}
