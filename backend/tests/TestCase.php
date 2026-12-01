<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    /**
     * Penjaga: tes hanya boleh jalan di database khusus tes.
     * Dipanggil sebelum RefreshDatabase, jadi data asli tidak akan tersentuh.
     */
    protected function refreshApplication()
    {
        parent::refreshApplication();

        $connection = config('database.default');
        $database = (string) config("database.connections.{$connection}.database");

        if (! str_ends_with($database, '_test') && $database !== ':memory:') {
            throw new RuntimeException(
                "Tes dibatalkan: database '{$database}' bukan database tes. ".
                "Nama database tes harus berakhiran '_test'."
            );
        }
    }
}