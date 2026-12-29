/*
 * SPDX-FileCopyrightText: 2026 Taslimul Hasan Toufique
 * SPDX-License-Identifier: Apache-2.0
 */

typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef int s32;
typedef unsigned long long u64;
typedef unsigned long size_t;

#define NR_IOCTL 29
#define NR_CLOSE 57
#define NR_WRITE 64
#define NR_EXECVE 221
#define NR_EXIT 93
#define NR_REBOOT 142

#define IOC(dir, nr, size) (((u32)(dir) << 30) | ((u32)(size) << 16) | ('K' << 8) | (nr))
#define IOC_W 1u
#define IOC_R 2u

#define MAGIC1 0xDEADBEEFu
#define MAGIC2 0xCAFEBABEu
#define PROFILE_VER 4
#define PKG_MAX 256
#define DOMAIN "u:r:ksu:s0"
#define MAX_UIDS 2048

struct info {
	u32 version;
	u32 flags;
	u32 features;
	u32 uapi;
};

struct allow_list {
	u16 count;
	u16 total;
	u32 uids[];
};

struct root_profile {
	s32 uid;
	s32 gid;
	u32 groups_count;
	s32 groups[32];
	struct {
		u64 effective;
		u64 permitted;
		u64 inheritable;
	} caps;
	char domain[64];
	s32 namespaces;
	u64 flags;
};

struct app_profile {
	u32 version;
	char key[PKG_MAX];
	s32 curr_uid;
	_Bool allow_su;
	union {
		struct {
			_Bool use_default;
			char template_name[PKG_MAX];
			struct root_profile profile;
		} rp;
		struct {
			_Bool use_default;
			_Bool umount_modules;
		} nrp;
	};
};

#define IOCTL_GRANT_ROOT IOC(0, 1, 0)
#define IOCTL_GET_INFO IOC(IOC_R, 2, sizeof(struct info))
#define IOCTL_GET_ALLOW_LIST IOC(IOC_R | IOC_W, 6, sizeof(struct allow_list))
#define IOCTL_SET_APP_PROFILE IOC(IOC_W, 12, 0)

static long sys(long nr, long a, long b, long c, long d)
{
	register long x8 __asm__("x8") = nr;
	register long x0 __asm__("x0") = a;
	register long x1 __asm__("x1") = b;
	register long x2 __asm__("x2") = c;
	register long x3 __asm__("x3") = d;
	__asm__ volatile("svc #0" : "+r"(x0) : "r"(x8), "r"(x1), "r"(x2), "r"(x3) : "memory");
	return x0;
}

void *memset(void *d, int c, size_t n)
{
	volatile u8 *p = d;
	while (n--)
		*p++ = (u8)c;
	return d;
}

static size_t len(const char *s)
{
	size_t n = 0;
	while (s[n])
		n++;
	return n;
}

static void out(const char *s)
{
	sys(NR_WRITE, 1, (long)s, len(s), 0);
}

static void num(u32 v)
{
	char b[12];
	int i = 11;
	b[i] = 0;
	do {
		b[--i] = '0' + v % 10;
		v /= 10;
	} while (v);
	out(b + i);
}

static int parse(const char *s, u32 *v)
{
	u64 r = 0;
	if (!*s)
		return -1;
	for (; *s; s++) {
		if (*s < '0' || *s > '9')
			return -1;
		r = r * 10 + (*s - '0');
		if (r > 0x7fffffff)
			return -1;
	}
	*v = (u32)r;
	return 0;
}

static int same(const char *a, const char *b)
{
	while (*a && *a == *b)
		a++, b++;
	return *a == *b;
}

static int driver(void)
{
	int fd = -1;
	sys(NR_REBOOT, MAGIC1, MAGIC2, 0, (long)&fd);
	return fd;
}

static int info(int fd)
{
	struct info i;
	memset(&i, 0, sizeof(i));
	if (sys(NR_IOCTL, fd, IOCTL_GET_INFO, (long)&i, 0) < 0)
		return 1;
	out("version ");
	num(i.version);
	out("\nflags ");
	num(i.flags);
	out("\n");
	return 0;
}

static int list(int fd)
{
	static union {
		struct allow_list l;
		u32 raw[1 + MAX_UIDS];
	} b;
	u32 i;
	b.l.count = MAX_UIDS;
	if (sys(NR_IOCTL, fd, IOCTL_GET_ALLOW_LIST, (long)&b, 0) < 0)
		return 1;
	for (i = 0; i < b.l.count && i < MAX_UIDS; i++) {
		num(b.l.uids[i]);
		out("\n");
	}
	return 0;
}

static int set(int fd, const char *uid, const char *pkg, const char *on)
{
	static struct app_profile p;
	u32 u;
	size_t n = len(pkg);
	if (parse(uid, &u) || n == 0 || n >= PKG_MAX || !(same(on, "0") || same(on, "1")))
		return 2;
	memset(&p, 0, sizeof(p));
	p.version = PROFILE_VER;
	for (size_t i = 0; i < n; i++)
		p.key[i] = pkg[i];
	p.curr_uid = (s32)u;
	p.allow_su = on[0] == '1';
	if (p.allow_su) {
		p.rp.use_default = 1;
		for (size_t i = 0; i < sizeof(DOMAIN); i++)
			p.rp.profile.domain[i] = DOMAIN[i];
	} else {
		p.nrp.use_default = 1;
	}
	return sys(NR_IOCTL, fd, IOCTL_SET_APP_PROFILE, (long)&p, 0) < 0;
}

static int run(int argc, char **argv, char **envp)
{
	int fd, r;
	if (argc < 2)
		return 2;
	fd = driver();
	if (fd < 0) {
		out("none\n");
		return 3;
	}
	if (same(argv[1], "sh")) {
		r = sys(NR_IOCTL, fd, IOCTL_GRANT_ROOT, 0, 0) < 0;
		sys(NR_CLOSE, fd, 0, 0, 0);
		if (r)
			return 4;
		sys(NR_EXECVE, (long)"/system/bin/sh", (long)(argv + 1), (long)envp, 0);
		return 5;
	}
	if (same(argv[1], "info"))
		r = info(fd);
	else if (same(argv[1], "list"))
		r = list(fd);
	else if (same(argv[1], "set") && argc == 5)
		r = set(fd, argv[2], argv[3], argv[4]);
	else
		r = 2;
	sys(NR_CLOSE, fd, 0, 0, 0);
	return r;
}

__attribute__((used)) void start(long *sp)
{
	int argc = (int)sp[0];
	char **argv = (char **)(sp + 1);
	sys(NR_EXIT, run(argc, argv, argv + argc + 1), 0, 0, 0);
	for (;;)
		;
}

__asm__(".global _start\n_start:\n\tmov x0, sp\n\tb start\n");
