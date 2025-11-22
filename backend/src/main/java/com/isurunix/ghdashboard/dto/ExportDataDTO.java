package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExportDataDTO {

    private String exportVersion;
    private LocalDateTime exportedAt;
    private List<ExportedBoardDTO> boards;
}
