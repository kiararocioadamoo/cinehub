package com.cinehub.presentation.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovieSnapshotResponse {

    private String title;

    private String posterPath;

    private Integer releaseYear;
}
