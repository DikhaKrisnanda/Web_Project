<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daftar Media - FlipPlay</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100 text-gray-800 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">
        <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
                <h1 class="text-2xl font-bold text-gray-900">Daftar Media FlipPlay</h1>
                <p class="text-sm text-gray-600 mt-1">Katalog media beserta thumbnail dan detail informasi.</p>
            </div>
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-700 self-start sm:self-auto">
                Total: {{ count($media) }} Media
            </span>
        </div>

        <div class="bg-white shadow-sm ring-1 ring-gray-200 rounded-xl overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200 text-sm text-left">
                    <thead class="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
                        <tr>
                            <th scope="col" class="px-4 py-3.5">ID</th>
                            <th scope="col" class="px-4 py-3.5">Judul Media</th>
                            <th scope="col" class="px-4 py-3.5">Genre</th>
                            <th scope="col" class="px-4 py-3.5">Tipe</th>
                            <th scope="col" class="px-4 py-3.5">Deskripsi</th>
                            <th scope="col" class="px-4 py-3.5">File</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 bg-white">
                        @forelse ($media as $item)
                            <tr class="hover:bg-gray-50 transition-colors">
                                <td class="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                                    {{ $item['id'] }}
                                </td>
                                <td class="px-4 py-3.5 font-semibold text-gray-900">
                                    {{ $item['title'] }}
                                </td>
                                <td class="px-4 py-3.5 text-gray-700 whitespace-nowrap">
                                    {{ $item['genre'] }}
                                </td>
                                <td class="px-4 py-3.5 whitespace-nowrap">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        {{ $item['type'] }}
                                    </span>
                                </td>
                                <td class="px-4 py-3.5 text-gray-600 max-w-md">
                                    {{ $item['description'] ?: '-' }}
                                </td>
                                <td class="px-4 py-3.5 whitespace-nowrap">
                                    @if (! empty($item['thumbnail_url']))
                                        <a href="{{ $item['thumbnail_url'] }}" target="_blank" rel="noopener noreferrer"
                                           class="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition">
                                            Buka File
                                        </a>
                                    @else
                                        <span class="text-gray-400 italic">Tidak ada</span>
                                    @endif
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="6" class="px-4 py-8 text-center text-gray-500">
                                    Belum ada data media yang tersimpan.
                                </td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</body>
</html>
