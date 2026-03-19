# Compilation de Luanti.
FROM debian:bookworm AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    git \
    ca-certificates \
    libirrlicht-dev \
    libgettextpo-dev \
    libfreetype6-dev \
    libsqlite3-dev \
    liblua5.1-0-dev \
    libluajit-5.1-dev \
    libcurl4-openssl-dev \
    libzstd-dev \
    zlib1g-dev \
    libjsoncpp-dev \
    libgmp-dev \
    libpng-dev \
    libjpeg-dev \
    libleveldb-dev \
    libpq-dev \
    libspatialindex-dev \
    && rm -rf /var/lib/apt/lists/*

# Compiler prometheus-cpp depuis les sources
RUN git clone --depth 1 --recurse-submodules https://github.com/jupp0r/prometheus-cpp.git /tmp/prometheus-cpp \
    && cmake -S /tmp/prometheus-cpp -B /tmp/prometheus-cpp/build \
        -DCMAKE_BUILD_TYPE=Release \
        -DENABLE_TESTING=OFF \
        -DENABLE_PUSH=OFF \
        -DBUILD_SHARED_LIBS=ON \
    && cmake --build /tmp/prometheus-cpp/build -j"$(nproc)" \
    && cmake --install /tmp/prometheus-cpp/build \
    && rm -rf /tmp/prometheus-cpp

# Clone du dépôt Luanti (ex-Minetest)
RUN git clone --depth 1 https://github.com/minetest/minetest.git /usr/src/luanti

WORKDIR /usr/src/luanti

# Compilation server-only avec Prometheus activé
RUN cmake -S . -B build \
        -DCMAKE_BUILD_TYPE=Release \
        -DBUILD_SERVER=TRUE \
        -DBUILD_CLIENT=FALSE \
        -DENABLE_PROMETHEUS=1 \
        -DRUN_IN_PLACE=FALSE \
        -DCMAKE_INSTALL_PREFIX=/usr \
    && cmake --build build -j"$(nproc)" \
    && cmake --install build

# Image legère.
FROM debian:bookworm-slim

# Dépendances runtime uniquement
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    ca-certificates \
    libsqlite3-0 \
    libluajit-5.1-2 \
    libcurl4 \
    libzstd1 \
    zlib1g \
    libjsoncpp25 \
    libgmp10 \
    libfreetype6 \
    libpng16-16 \
    libjpeg62-turbo \
    libncursesw6 \
    libleveldb1d \
    libpq5 \
    libspatialindex6 \
    && rm -rf /var/lib/apt/lists/*

# Copier le binaire compilé, les libs prometheus-cpp et les fichiers partagés depuis le builder
COPY --from=builder /usr/bin/luantiserver /usr/bin/luantiserver
COPY --from=builder /usr/local/lib/libprometheus-cpp*.so* /usr/local/lib/
COPY --from=builder /usr/share/luanti /usr/share/luanti
RUN ldconfig

# Créer les répertoires nécessaires
RUN mkdir -p /var/lib/minetest/games \
             /var/lib/minetest/worlds/world \
             /etc/minetest

# Cloner le game « Glitch » (platformer/parkour par Wuzzy)
RUN git clone --depth 1 https://codeberg.org/Wuzzy/Glitch.git \
        /var/lib/minetest/games/glitch \
    && rm -rf /var/lib/minetest/games/glitch/.git \
    && mkdir -p /usr/share/luanti/games \
    && cp -r /var/lib/minetest/games/glitch /usr/share/luanti/games/glitch

# Fichier de configuration par défaut (aussi monté en volume par docker-compose)
COPY minetest/minetest.conf /etc/minetest/minetest.conf

# Port du serveur Luanti + port Prometheus metrics
EXPOSE 30000/udp
EXPOSE 30000/tcp

CMD ["luantiserver", "--config", "/etc/minetest/minetest.conf", "--gameid", "glitch", "--worldname", "world"]
