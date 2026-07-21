package br.com.fintrack.controller;

import org.jboss.logging.Logger;

import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.util.Map;

@Provider
public class ExceptionHandler implements ExceptionMapper<Exception> {

    private static final Logger LOG = Logger.getLogger(ExceptionHandler.class);

    @Override
    public Response toResponse(Exception exception) {
        if (exception instanceof NotFoundException) {
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(Map.of(
                            "erro", exception.getMessage(),
                            "status", 404))
                    .build();
        }

        if (exception instanceof IllegalArgumentException) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of(
                            "erro", exception.getMessage(),
                            "status", 400))
                    .build();
        }

        if (exception instanceof IllegalStateException) {
            return Response.status(Response.Status.CONFLICT)
                    .entity(Map.of(
                            "erro", exception.getMessage(),
                            "status", 409))
                    .build();
        }

        if (exception instanceof WebApplicationException webException) {
            int status = webException.getResponse().getStatus();
            return Response.status(status)
                    .entity(Map.of(
                            "erro", exception.getMessage(),
                            "status", status))
                    .build();
        }

        LOG.error("Erro interno não tratado", exception);

        return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                .entity(Map.of(
                        "erro", "Erro interno do servidor",
                        "status", 500))
                .build();
    }
}
