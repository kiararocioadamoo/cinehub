package com.cinehub.application.mapper;

import com.cinehub.domain.model.MovieSnapshot;
import com.cinehub.domain.model.WatchInteraction;
import com.cinehub.presentation.dto.response.InteractionResponse;
import com.cinehub.presentation.dto.response.MovieSnapshotResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface InteractionMapper {

    @Mapping(source = "movieSnapshot", target = "movieSnapshot")
    InteractionResponse toResponse(WatchInteraction interaction);

    List<InteractionResponse> toResponseList(List<WatchInteraction> interactions);

    MovieSnapshotResponse toSnapshotResponse(MovieSnapshot snapshot);
}
