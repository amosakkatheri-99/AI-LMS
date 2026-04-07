const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const colors = {
  error: "\x1b[31m", // Red
  warn: "\x1b[33m", // Yellow
  info: "\x1b[36m", // Cyan
  http: "\x1b[35m", // Magenta
  debug: "\x1b[32m", // Green
  reset: "\x1b[0m",
};

class Logger {
  constructor() {
    this.level = process.env.NODE_ENV === "production" ? "info" : "debug";
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString();
    const color = colors[level] || colors.reset;

    let logMessage = `${color}[${timestamp}] [${level.toUpperCase()}]${
      colors.reset
    }`;

    if (typeof message === "object") {
      logMessage += `\n${JSON.stringify(message, null, 2)}`;
    } else {
      logMessage += ` ${message}`;
    }

    if (Object.keys(meta).length > 0) {
      logMessage += `\n${color}Meta:${colors.reset} ${JSON.stringify(
        meta,
        null,
        2
      )}`;
    }

    return logMessage;
  }

  error(message, meta = {}) {
    console.error(this.formatMessage("error", message, meta));
  }

  warn(message, meta = {}) {
    console.warn(this.formatMessage("warn", message, meta));
  }

  info(message, meta = {}) {
    console.info(this.formatMessage("info", message, meta));
  }

  http(message, meta = {}) {
    if (this.level === "debug" || this.level === "http") {
      console.log(this.formatMessage("http", message, meta));
    }
  }

  debug(message, meta = {}) {
    if (this.level === "debug") {
      console.debug(this.formatMessage("debug", message, meta));
    }
  }
}

export default new Logger();
