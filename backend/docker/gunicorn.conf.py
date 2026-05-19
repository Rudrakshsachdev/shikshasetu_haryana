import multiprocessing

# Gunicorn configuration file for production
bind = "0.0.0.0:8000"
workers = multiprocessing.cpu_count() * 2 + 1
threads = 2
worker_class = "gthread"

# Timeout and keepalive
timeout = 60
keepalive = 5

# Logging configuration (JSON/standard output)
accesslog = "-"
errorlog = "-"
loglevel = "info"

# Process name
proc_name = "shikshasetu_backend"

# Security: drop privileges (though Docker handles this, it's good defense-in-depth)
limit_request_line = 4094
limit_request_fields = 100
limit_request_field_size = 8190
