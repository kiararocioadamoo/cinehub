package com.cinehub.presentation.dto.request;

import com.cinehub.domain.model.enums.MediaType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AddToWatchlistRequest {

    @NotNull
    private MediaType mediaType;
}
