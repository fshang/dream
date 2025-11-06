# 使用Nginx官方镜像作为基础
FROM nginx:alpine

# 复制前端文件到Nginx的html目录
COPY . /usr/share/nginx/html

# 复制Nginx配置文件
COPY nginx.conf /etc/nginx/nginx.conf

# 暴露端口
EXPOSE 80

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]