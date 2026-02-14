package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Export data containing boards and their pull requests")
public class ExportDataDTO {

    @Schema(description = "Export format version", example = "1.0")
    private String exportVersion;

    @Schema(description = "Timestamp when the export was generated")
    private LocalDateTime exportedAt;

    @Schema(description = "Exported boards with their pull requests")
    private List<ExportedBoardDTO> boards;
}
