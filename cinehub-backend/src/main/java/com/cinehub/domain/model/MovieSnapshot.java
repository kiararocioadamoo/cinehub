package com.cinehub.domain.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovieSnapshot {

    private String title;

    private String posterPath;

    private Integer releaseYear;
}
