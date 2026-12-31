FROM node:24-alpine
WORKDIR /juego
COPY index.html carga.js juego.js manifest.webmanifest three.min.js combi-modelo.js pasajeros-modelo.js chofer-modelo.js monumentos-modelo.js ./
COPY imagenes ./imagenes
COPY letras ./letras
COPY servidor/server.mjs servidor/base.mjs servidor/apodos.mjs servidor/admin.mjs ./servidor/
RUN mkdir /datos && chown node:node /datos
ENV DATOS=/datos PUERTO=8080 NODE_ENV=production
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=20s CMD wget -qO- http://127.0.0.1:8080/salud || exit 1
CMD ["node", "servidor/server.mjs"]
