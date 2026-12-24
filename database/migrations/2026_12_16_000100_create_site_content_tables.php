<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pengaturan situs (satu baris saja / singleton)
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            // Identitas
            $table->string('site_name');
            $table->string('tagline')->nullable();
            $table->string('business_type')->nullable();
            $table->string('service_area')->nullable();
            $table->string('logo')->nullable();
            $table->string('logo_light')->nullable();
            $table->string('favicon')->nullable();
            // Kontak
            $table->string('whatsapp')->nullable();
            $table->string('whatsapp_message')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('address')->nullable();
            $table->string('city')->nullable();
            $table->string('province')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('opening_hours')->nullable();
            $table->string('maps_url', 1000)->nullable();
            $table->text('maps_embed_url')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('notification_email')->nullable();
            // Media sosial
            $table->string('instagram')->nullable();
            $table->string('facebook')->nullable();
            $table->string('tiktok')->nullable();
            $table->string('youtube')->nullable();
            $table->string('linkedin')->nullable();
            $table->string('pinterest')->nullable();
            // Tentang kami
            $table->string('about_eyebrow')->nullable();
            $table->string('about_title')->nullable();
            $table->text('about_body')->nullable();
            $table->string('about_image')->nullable();
            $table->string('about_image_secondary')->nullable();
            $table->json('about_values')->nullable();
            $table->string('founded_year', 4)->nullable();
            // Ajakan (CTA) & footer
            $table->string('cta_title')->nullable();
            $table->text('cta_body')->nullable();
            $table->string('cta_button_label')->nullable();
            $table->text('footer_note')->nullable();
            // SEO & analitik
            $table->string('seo_title')->nullable();
            $table->string('seo_description', 320)->nullable();
            $table->string('seo_keywords')->nullable();
            $table->string('og_image')->nullable();
            $table->string('ga4_id', 30)->nullable();
            $table->string('price_range', 10)->nullable();
            $table->decimal('rating_value', 2, 1)->nullable();
            $table->unsignedInteger('rating_count')->nullable();
            $table->timestamps();
        });

        Schema::create('heroes', function (Blueprint $table) {
            $table->id();
            $table->string('eyebrow')->nullable();
            $table->string('title');
            $table->string('highlight')->nullable();
            $table->text('subtitle')->nullable();
            $table->string('primary_cta_label')->nullable();
            $table->string('primary_cta_url')->nullable();
            $table->string('secondary_cta_label')->nullable();
            $table->string('secondary_cta_url')->nullable();
            $table->string('image')->nullable();
            $table->string('image_secondary')->nullable();
            $table->string('image_alt')->nullable();
            $table->string('trust_label')->nullable();
            $table->string('trust_value')->nullable();
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('stats', function (Blueprint $table) {
            $table->id();
            $table->string('prefix', 20)->nullable();
            $table->decimal('value', 12, 1);
            $table->string('suffix', 20)->nullable();
            $table->string('label');
            $table->string('description')->nullable();
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('icon', 60)->nullable();
            $table->string('summary', 300)->nullable();
            $table->text('description')->nullable();
            $table->json('features')->nullable();
            $table->unsignedBigInteger('price_from')->nullable();
            $table->string('price_unit', 40)->nullable();
            $table->string('price_note')->nullable();
            $table->string('image')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('process_steps', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('duration', 60)->nullable();
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('portfolio_items', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('category', 80)->index();
            $table->string('location')->nullable();
            $table->string('year', 4)->nullable();
            $table->string('image');
            $table->string('description', 500)->nullable();
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('role')->nullable();
            $table->text('quote');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->string('avatar')->nullable();
            $table->string('project')->nullable();
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('question');
            $table->text('answer');
            $table->unsignedInteger('sort')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('whatsapp', 30);
            $table->string('email')->nullable();
            $table->string('service')->nullable();
            $table->text('message');
            $table->boolean('is_read')->default(false)->index();
            $table->timestamp('read_at')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['contact_messages', 'faqs', 'testimonials', 'portfolio_items', 'process_steps', 'services', 'stats', 'heroes', 'site_settings'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
