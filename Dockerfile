FROM nginx:1.27-alpine

# Serve o artefato gerado por `npm run build` (exportação estática em dist/).
COPY dist/ /usr/share/nginx/html/
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
