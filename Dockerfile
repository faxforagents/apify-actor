# The image indexers and the Apify platform build. Node 24 (apify 4 needs Node 22.15 or newer), no browser.
FROM apify/actor-node:24

COPY package*.json ./
# Optional dependencies stay in: apify 4 keeps local storage through a native module that npm installs
# as an optional, per-platform package.
RUN npm --quiet set progress=false \
    && npm install --omit=dev \
    && echo "Installed NPM packages:" \
    && (npm list --omit=dev --all || true) \
    && echo "Node.js version:" \
    && node --version \
    && echo "NPM version:" \
    && npm --version

COPY . ./

CMD npm start --silent
