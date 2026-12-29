<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use Database\Seeders\CreatorSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Modul5ApiTest extends TestCase
{
    use RefreshDatabase;

    private function fakePng(string $name = 'cover.png'): UploadedFile
    {
        $pngBytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

        return UploadedFile::fake()->createWithContent($name, $pngBytes);
    }

    public function test_user_can_register_and_cannot_inject_creator_role(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Dikha Krisnanda',
            'email' => 'dikha@flipplay.com',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('user.name', 'Dikha Krisnanda')
            ->assertJsonPath('user.email', 'dikha@flipplay.com')
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', [
            'email' => 'dikha@flipplay.com',
            'role' => 'user',
        ]);
    }

    public function test_login_me_and_logout_invalidate_jwt_token(): void
    {
        User::create([
            'name' => 'Regular User',
            'email' => 'user@flipplay.com',
            'password' => 'password123',
        ]);

        // Invalid login returns 401 JSON
        $this->postJson('/api/auth/login', [
            'email' => 'user@flipplay.com',
            'password' => 'wrong-password',
        ])->assertStatus(401)
            ->assertJsonStructure(['message']);

        // Unauthenticated /api/auth/me returns 401 JSON even without Accept header
        $this->get('/api/auth/me')
            ->assertStatus(401)
            ->assertJsonStructure(['message']);

        // Valid login
        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'user@flipplay.com',
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['access_token', 'token_type', 'expires_in', 'user']);

        $token = $loginResponse->json('access_token');

        // /api/auth/me with token
        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'user@flipplay.com');

        // Logout invalidates token
        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/auth/logout')
            ->assertStatus(200);

        auth('api')->forgetUser();

        // Using invalidated token fails with 401
        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    public function test_public_media_routes_work_and_creator_studio_enforces_rbac(): void
    {
        $media = Media::create([
            'title' => 'Naruto Shippuden',
            'type' => 'anime',
            'genre' => 'Action',
            'description' => 'Ninja story',
        ]);

        // Public endpoints accessible without auth
        $this->getJson('/api/media')
            ->assertStatus(200)
            ->assertJsonFragment(['title' => 'Naruto Shippuden']);

        $this->getJson('/api/media/'.$media->id)
            ->assertStatus(200)
            ->assertJsonPath('data.title', 'Naruto Shippuden');

        // Regular user gets 403 on creator-studio routes
        $regularUser = User::create([
            'name' => 'Biasa',
            'email' => 'biasa@flipplay.com',
            'password' => 'password123',
        ]);
        $userToken = auth('api')->login($regularUser);

        $this->withHeader('Authorization', 'Bearer '.$userToken)
            ->postJson('/api/creator-studio/media', [
                'title' => 'Bleach',
                'type' => 'anime',
                'genre' => 'Action',
            ])
            ->assertStatus(403)
            ->assertJsonStructure(['message']);
    }

    public function test_creator_studio_crud_with_thumbnail_upload_and_cleanup(): void
    {
        Storage::fake('public');

        $this->seed(CreatorSeeder::class);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'creator@flipplay.com',
            'password' => 'password123',
        ])->assertStatus(200);

        $creatorToken = $loginResponse->json('access_token');

        // Validation error returns 422 JSON
        $this->withHeader('Authorization', 'Bearer '.$creatorToken)
            ->post('/api/creator-studio/media', [
                'title' => '',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['message', 'errors']);

        // Create with thumbnail
        $createResponse = $this->withHeader('Authorization', 'Bearer '.$creatorToken)
            ->post('/api/creator-studio/media', [
                'title' => 'Solo Leveling',
                'type' => 'anime',
                'genre' => 'Action',
                'description' => 'Hunter story',
                'thumbnail' => $this->fakePng('solo.png'),
            ]);

        $createResponse->assertStatus(201)
            ->assertJsonPath('data.title', 'Solo Leveling');

        $mediaId = $createResponse->json('data.id');
        $oldThumbnail = $createResponse->json('data.thumbnail');
        $this->assertNotNull($oldThumbnail);
        $this->assertStringContainsString('/storage/thumbnails/', $createResponse->json('data.thumbnail_url'));
        Storage::disk('public')->assertExists($oldThumbnail);

        // Update via POST + _method=PUT with new thumbnail deletes old thumbnail
        $updateResponse = $this->withHeader('Authorization', 'Bearer '.$creatorToken)
            ->post('/api/creator-studio/media/'.$mediaId, [
                '_method' => 'PUT',
                'title' => 'Solo Leveling Season 2',
                'thumbnail' => $this->fakePng('solo2.png'),
            ]);

        $updateResponse->assertStatus(200)
            ->assertJsonPath('data.title', 'Solo Leveling Season 2');

        $newThumbnail = $updateResponse->json('data.thumbnail');
        $this->assertNotEquals($oldThumbnail, $newThumbnail);
        Storage::disk('public')->assertMissing($oldThumbnail);
        Storage::disk('public')->assertExists($newThumbnail);

        // Destroy removes media and deletes thumbnail from public disk
        $this->withHeader('Authorization', 'Bearer '.$creatorToken)
            ->deleteJson('/api/creator-studio/media/'.$mediaId)
            ->assertStatus(200);

        Storage::disk('public')->assertMissing($newThumbnail);
        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
    }

    public function test_web_media_page_displays_media_table_with_file_button_and_fallback(): void
    {
        Media::create([
            'title' => 'Attack on Titan',
            'type' => 'anime',
            'genre' => 'Action',
            'description' => 'Titans vs humanity',
            'thumbnail' => 'thumbnails/aot.png',
        ]);

        Media::create([
            'title' => 'Classroom of the Elite',
            'type' => 'light-novel',
            'genre' => 'Psychological',
            'description' => null,
            'thumbnail' => null,
        ]);

        $response = $this->get('/media');

        $response->assertStatus(200)
            ->assertSee('Attack on Titan')
            ->assertSee('Titans vs humanity')
            ->assertSee('Buka File')
            ->assertSee('target="_blank"', false)
            ->assertSee('/storage/thumbnails/aot.png', false)
            ->assertSeeInOrder(['Classroom of the Elite', 'Psychological', 'light-novel', '-', 'Tidak ada']);
    }
}
