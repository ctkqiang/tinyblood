#if defined(__APPLE__)
#define _DARWIN_C_SOURCE
#elif !defined(_WIN32)
#define _DEFAULT_SOURCE
#define _POSIX_C_SOURCE 200809L
#endif

#include <stddef.h>
#include <stdint.h>
#include <string.h>

#if defined(_WIN32)
#define WIN32_LEAN_AND_MEAN
#include <windows.h>

#define TB_MAX_HANDLES 64
static HANDLE g_tb_handles[TB_MAX_HANDLES];

static int32_t tb_alloc_slot(HANDLE h) {
    for (int32_t i = 0; i < TB_MAX_HANDLES; i++) {
        if (g_tb_handles[i] == NULL || g_tb_handles[i] == INVALID_HANDLE_VALUE) {
            g_tb_handles[i] = h;
            return i + 1;
        }
    }
    return -1;
}

static HANDLE tb_get_handle(int32_t slot) {
    if (slot < 1 || slot > TB_MAX_HANDLES) {
        return INVALID_HANDLE_VALUE;
    }
    HANDLE h = g_tb_handles[slot - 1];
    return h == NULL ? INVALID_HANDLE_VALUE : h;
}

int32_t tb_serial_open(const uint8_t *path, size_t path_len, uint32_t baud) {
    if (path == NULL || path_len == 0 || path_len >= 500) {
        return -1;
    }
    char buf[512];
    size_t off = 0;
    if (path_len >= 3 && (path[0] == 'C' || path[0] == 'c') &&
        (path[1] == 'O' || path[1] == 'o') && (path[2] == 'M' || path[2] == 'm')) {
        buf[0] = '\\';
        buf[1] = '\\';
        buf[2] = '.';
        buf[3] = '\\';
        off = 4;
    }
    for (size_t i = 0; i < path_len; i++) {
        if (path[i] == 0) {
            return -1;
        }
        buf[off + i] = (char)path[i];
    }
    buf[off + path_len] = '\0';

    HANDLE h = CreateFileA(buf, GENERIC_READ | GENERIC_WRITE, 0, NULL, OPEN_EXISTING, 0, NULL);
    if (h == INVALID_HANDLE_VALUE) {
        return -1;
    }
    DCB dcb;
    memset(&dcb, 0, sizeof(dcb));
    dcb.DCBlength = sizeof(dcb);
    if (!GetCommState(h, &dcb)) {
        CloseHandle(h);
        return -1;
    }
    dcb.BaudRate = baud;
    dcb.ByteSize = 8;
    dcb.Parity = NOPARITY;
    dcb.StopBits = ONESTOPBIT;
    dcb.fBinary = TRUE;
    dcb.fParity = FALSE;
    dcb.fOutxCtsFlow = FALSE;
    dcb.fOutxDsrFlow = FALSE;
    dcb.fDtrControl = DTR_CONTROL_DISABLE;
    dcb.fRtsControl = RTS_CONTROL_DISABLE;
    dcb.fOutX = FALSE;
    dcb.fInX = FALSE;
    if (!SetCommState(h, &dcb)) {
        CloseHandle(h);
        return -1;
    }
    COMMTIMEOUTS to;
    memset(&to, 0, sizeof(to));
    to.ReadIntervalTimeout = 10;
    to.ReadTotalTimeoutConstant = 50;
    to.WriteTotalTimeoutConstant = 1000;
    SetCommTimeouts(h, &to);
    PurgeComm(h, PURGE_RXCLEAR | PURGE_TXCLEAR);

    int32_t slot = tb_alloc_slot(h);
    if (slot < 0) {
        CloseHandle(h);
        return -1;
    }
    return slot;
}

int32_t tb_serial_close(int32_t handle) {
    HANDLE h = tb_get_handle(handle);
    if (h == INVALID_HANDLE_VALUE) {
        return -1;
    }
    g_tb_handles[handle - 1] = NULL;
    return CloseHandle(h) ? 0 : -1;
}

int32_t tb_serial_set_dtr_rts(int32_t handle, int32_t dtr, int32_t rts) {
    HANDLE h = tb_get_handle(handle);
    if (h == INVALID_HANDLE_VALUE) {
        return -1;
    }
    BOOL ok1 = EscapeCommFunction(h, dtr ? SETDTR : CLRDTR);
    BOOL ok2 = EscapeCommFunction(h, rts ? SETRTS : CLRRTS);
    return (ok1 && ok2) ? 0 : -1;
}

int32_t tb_serial_flush(int32_t handle) {
    HANDLE h = tb_get_handle(handle);
    if (h == INVALID_HANDLE_VALUE) {
        return -1;
    }
    return PurgeComm(h, PURGE_RXCLEAR | PURGE_TXCLEAR) ? 0 : -1;
}

int32_t tb_serial_sleep_ms(uint32_t ms) {
    Sleep(ms);
    return 0;
}

int64_t tb_serial_write(int32_t handle, const uint8_t *data, size_t len) {
    HANDLE h = tb_get_handle(handle);
    if (h == INVALID_HANDLE_VALUE || (data == NULL && len > 0)) {
        return -1;
    }
    size_t sent = 0;
    while (sent < len) {
        DWORD chunk = (len - sent) > 65536u ? 65536u : (DWORD)(len - sent);
        DWORD wrote = 0;
        if (!WriteFile(h, data + sent, chunk, &wrote, NULL)) {
            return -1;
        }
        if (wrote == 0) {
            return -1;
        }
        sent += (size_t)wrote;
    }
    return (int64_t)sent;
}

int64_t tb_serial_read(int32_t handle, uint8_t *buf, size_t max_len, uint32_t timeout_ms) {
    HANDLE h = tb_get_handle(handle);
    if (h == INVALID_HANDLE_VALUE || (buf == NULL && max_len > 0)) {
        return -1;
    }
    if (max_len == 0) {
        return 0;
    }
    COMMTIMEOUTS to;
    memset(&to, 0, sizeof(to));
    to.ReadIntervalTimeout = 10;
    to.ReadTotalTimeoutConstant = timeout_ms;
    to.WriteTotalTimeoutConstant = 1000;
    SetCommTimeouts(h, &to);

    DWORD want = max_len > 65536u ? 65536u : (DWORD)max_len;
    DWORD got = 0;
    if (!ReadFile(h, buf, want, &got, NULL)) {
        return -1;
    }
    return (int64_t)got;
}

int64_t tb_serial_list_ports(uint8_t *buf, size_t max_len) {
    if (buf == NULL || max_len == 0) {
        return 0;
    }
    char names[65536];
    DWORD got = QueryDosDeviceA(NULL, names, (DWORD)sizeof(names));
    if (got == 0) {
        return 0;
    }
    size_t out = 0;
    size_t i = 0;
    while (i < (size_t)got && names[i] != '\0') {
        const char *entry = names + i;
        size_t len = strlen(entry);
        if (len >= 4 && (entry[0] == 'C' || entry[0] == 'c') &&
            (entry[1] == 'O' || entry[1] == 'o') &&
            (entry[2] == 'M' || entry[2] == 'm') &&
            entry[3] >= '0' && entry[3] <= '9') {
            int digits_only = 1;
            for (size_t j = 3; j < len; j++) {
                if (entry[j] < '0' || entry[j] > '9') {
                    digits_only = 0;
                    break;
                }
            }
            if (digits_only && out + len + 1 < max_len) {
                memcpy(buf + out, entry, len);
                out += len;
                buf[out++] = '\n';
            }
        }
        i += len + 1;
    }
    return (int64_t)out;
}

#else

#include <errno.h>
#include <fcntl.h>
#include <poll.h>
#include <sys/ioctl.h>
#include <termios.h>
#include <time.h>
#include <unistd.h>

#if defined(__APPLE__)
#include <IOKit/serial/ioss.h>
#endif

static speed_t tb_baud_constant(uint32_t baud) {
    switch (baud) {
        case 9600: return B9600;
        case 19200: return B19200;
        case 38400: return B38400;
        case 57600: return B57600;
        case 115200: return B115200;
        case 230400: return B230400;
#ifdef B460800
        case 460800: return B460800;
#endif
#ifdef B921600
        case 921600: return B921600;
#endif
#ifdef B1500000
        case 1500000: return B1500000;
#endif
        default: return B115200;
    }
}

int32_t tb_serial_open(const uint8_t *path, size_t path_len, uint32_t baud) {
    if (path == NULL || path_len == 0 || path_len >= 511) {
        return -1;
    }
    char path_buf[512];
    for (size_t i = 0; i < path_len; i++) {
        if (path[i] == 0) {
            return -1;
        }
        path_buf[i] = (char)path[i];
    }
    path_buf[path_len] = '\0';

    int fd = -1;
    if (path_len > 5 && path_buf[0] == 'f' && path_buf[1] == 'd' &&
        path_buf[2] == ':' && path_buf[3] == '/' && path_buf[4] == '/') {
        int parsed = 0;
        for (size_t i = 5; i < path_len; i++) {
            if (path_buf[i] < '0' || path_buf[i] > '9') {
                return -1;
            }
            parsed = (parsed * 10) + (path_buf[i] - '0');
            if (parsed > 65535) {
                return -1;
            }
        }
        if (fcntl(parsed, F_GETFD) < 0) {
            return -1;
        }
        fd = dup(parsed);
        if (fd < 0) {
            return -1;
        }
        if (!isatty(fd)) {
            return (int32_t)fd;
        }
    } else {
        fd = open(path_buf, O_RDWR | O_NOCTTY | O_NONBLOCK);
    }
    if (fd < 0) {
        return -1;
    }
    struct termios tio;
    if (tcgetattr(fd, &tio) != 0) {
        close(fd);
        return -1;
    }
    tio.c_iflag &= ~(tcflag_t)(IGNBRK | BRKINT | PARMRK | ISTRIP | INLCR | IGNCR | ICRNL | IXON | IXOFF | IXANY);
    tio.c_oflag &= ~(tcflag_t)(OPOST);
    tio.c_lflag &= ~(tcflag_t)(ECHO | ECHONL | ICANON | ISIG | IEXTEN);
    tio.c_cflag &= ~(tcflag_t)(CSIZE | PARENB | CSTOPB);
#ifdef CRTSCTS
    tio.c_cflag &= ~(tcflag_t)(CRTSCTS);
#endif
    tio.c_cflag |= (tcflag_t)(CS8 | CREAD | CLOCAL);
    tio.c_cc[VMIN] = 0;
    tio.c_cc[VTIME] = 0;

    speed_t spd = tb_baud_constant(baud);
    cfsetispeed(&tio, spd);
    cfsetospeed(&tio, spd);
    if (tcsetattr(fd, TCSANOW, &tio) != 0) {
        close(fd);
        return -1;
    }
#if defined(__APPLE__)
    speed_t custom = (speed_t)baud;
    (void)ioctl(fd, IOSSIOSPEED, &custom);
#endif
    tcflush(fd, TCIOFLUSH);
    return (int32_t)fd;
}

int32_t tb_serial_close(int32_t handle) {
    if (handle < 0) {
        return -1;
    }
    return close((int)handle) == 0 ? 0 : -1;
}

int32_t tb_serial_set_dtr_rts(int32_t handle, int32_t dtr, int32_t rts) {
    if (handle < 0) {
        return -1;
    }
    int status = 0;
    if (ioctl((int)handle, TIOCMGET, &status) != 0) {
        return -1;
    }
    if (dtr) {
        status |= TIOCM_DTR;
    } else {
        status &= ~TIOCM_DTR;
    }
    if (rts) {
        status |= TIOCM_RTS;
    } else {
        status &= ~TIOCM_RTS;
    }
    return ioctl((int)handle, TIOCMSET, &status) == 0 ? 0 : -1;
}

int32_t tb_serial_flush(int32_t handle) {
    if (handle < 0) {
        return -1;
    }
    return tcflush((int)handle, TCIOFLUSH) == 0 ? 0 : -1;
}

int32_t tb_serial_sleep_ms(uint32_t ms) {
    struct timespec req;
    req.tv_sec = (time_t)(ms / 1000u);
    req.tv_nsec = (long)((ms % 1000u) * 1000000u);
    while (nanosleep(&req, &req) == -1 && errno == EINTR) {
    }
    return 0;
}

int64_t tb_serial_write(int32_t handle, const uint8_t *data, size_t len) {
    if (handle < 0 || (data == NULL && len > 0)) {
        return -1;
    }
    size_t sent = 0;
    while (sent < len) {
        ssize_t n = write((int)handle, data + sent, len - sent);
        if (n > 0) {
            sent += (size_t)n;
            continue;
        }
        if (n < 0 && (errno == EINTR)) {
            continue;
        }
        if (n < 0 && (errno == EAGAIN || errno == EWOULDBLOCK)) {
            struct pollfd pfd;
            pfd.fd = (int)handle;
            pfd.events = POLLOUT;
            pfd.revents = 0;
            int pr = poll(&pfd, 1, 1000);
            if (pr <= 0) {
                return -1;
            }
            continue;
        }
        return -1;
    }
    return (int64_t)sent;
}

int64_t tb_serial_read(int32_t handle, uint8_t *buf, size_t max_len, uint32_t timeout_ms) {
    if (handle < 0 || (buf == NULL && max_len > 0)) {
        return -1;
    }
    if (max_len == 0) {
        return 0;
    }
    struct pollfd pfd;
    pfd.fd = (int)handle;
    pfd.events = POLLIN;
    pfd.revents = 0;
    int pr = poll(&pfd, 1, (int)timeout_ms);
    if (pr == 0) {
        return 0;
    }
    if (pr < 0) {
        return -1;
    }
    ssize_t n = read((int)handle, buf, max_len);
    if (n < 0) {
        if (errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR) {
            return 0;
        }
        return -1;
    }
    return (int64_t)n;
}

int64_t tb_serial_list_ports(uint8_t *buf, size_t max_len) {
    (void)buf;
    (void)max_len;
    return 0;
}

#endif
