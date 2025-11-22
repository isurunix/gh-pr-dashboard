package com.isurunix.ghdashboard.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImportRequestDTO {

    @NotEmpty(message = "Boards list cannot be empty")
    @Valid
    private List<ExportedBoardDTO> boards;

    private boolean overwriteExisting = false;
}
