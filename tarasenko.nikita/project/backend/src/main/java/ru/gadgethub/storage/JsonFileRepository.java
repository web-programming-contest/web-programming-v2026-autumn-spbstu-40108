package ru.gadgethub.storage;

import jakarta.annotation.PreDestroy;
import tools.jackson.databind.json.JsonMapper;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Function;

public abstract class JsonFileRepository<T> {

    private final Path file;
    private final JsonMapper mapper;
    private final Class<T[]> arrayType;
    private final ExecutorService executor;

    protected JsonFileRepository(Path file, JsonMapper mapper, Class<T[]> arrayType) {
        this.file = file;
        this.mapper = mapper;
        this.arrayType = arrayType;
        this.executor = Executors.newSingleThreadExecutor(task -> {
            Thread thread = new Thread(task, "json-io-" + file.getFileName());
            thread.setDaemon(true);
            return thread;
        });
    }

    public CompletableFuture<List<T>> findAll() {
        return CompletableFuture.supplyAsync(this::readFile, executor);
    }

    protected <R> CompletableFuture<R> modify(Function<List<T>, R> action) {
        return CompletableFuture.supplyAsync(() -> {
            List<T> items = readFile();
            R result = action.apply(items);
            writeFile(items);
            return result;
        }, executor);
    }

    @PreDestroy
    public void shutdown() {
        executor.shutdown();
    }

    private List<T> readFile() {
        if (Files.notExists(file)) {
            return new ArrayList<>();
        }
        try {
            T[] items = mapper.readValue(file.toFile(), arrayType);
            return new ArrayList<>(Arrays.asList(items));
        } catch (Exception e) {
            throw new StorageException("Не удалось прочитать файл " + file, e);
        }
    }

    private void writeFile(List<T> items) {
        try {
            Path parent = file.toAbsolutePath().getParent();
            Files.createDirectories(parent);
            Path temp = parent.resolve(file.getFileName() + ".tmp");
            mapper.writerWithDefaultPrettyPrinter().writeValue(temp.toFile(), items);
            Files.move(temp, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (Exception e) {
            throw new StorageException("Не удалось записать файл " + file, e);
        }
    }
}
