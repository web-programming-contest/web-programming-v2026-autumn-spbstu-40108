package ru.gadgethub.goods;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import ru.gadgethub.storage.JsonFileRepository;
import tools.jackson.databind.json.JsonMapper;

import java.nio.file.Path;

@Repository
public class GoodsRepository extends JsonFileRepository<Good> {

    public GoodsRepository(JsonMapper mapper, @Value("${app.data.dir}") String dataDir) {
        super(Path.of(dataDir, "goods.json"), mapper, Good[].class);
    }
}
