// Each prompt: q, hint, typo (allow one typo), t: five tiers, common to obscure. "Name|alias|alias;Name"
const BANK=[
{q:"Name a Linux distribution.",hint:"Any distro, alive or dead.",typo:1,t:[
"Ubuntu;Debian;Arch Linux|arch;Fedora;Linux Mint|mint;Manjaro;Kali|kali linux",
"Pop!_OS|popos|pop;openSUSE|suse|opensuse tumbleweed|opensuse leap;Gentoo;CentOS|centos stream;Red Hat Enterprise Linux|rhel|red hat|redhat;NixOS|nix;EndeavourOS|endeavour;Zorin OS|zorin;CachyOS|cachy",
"Alpine;Void;Slackware;elementary OS|elementary;Rocky Linux|rocky;AlmaLinux|alma;MX Linux|mx;Garuda;SteamOS;Bazzite;Tails;Raspberry Pi OS|raspbian;Parrot|parrot os",
"Solus;Puppy Linux|puppy;Nobara;Artix;Mageia;Devuan;Deepin;KDE neon|neon;Kubuntu;Xubuntu;Lubuntu;Pardus;antiX;Guix System|guix;Asahi Linux|asahi;ChromeOS|chrome os;Oracle Linux;Amazon Linux;OpenWrt;Tiny Core|tinycore;Mandriva;PCLinuxOS;Clear Linux",
"CRUX;KISS Linux|kiss;Chimera Linux|chimera;Bedrock Linux|bedrock;GoboLinux|gobo;Linux From Scratch|lfs;Yggdrasil;Softlanding Linux System|sls;MCC Interim Linux|mcc interim;Damn Small Linux|dsl;Mandrake;Funtoo;Sabayon;openEuler;ALT Linux|alt;ROSA;Calculate Linux|calculate;Endless OS|endless;postmarketOS;Azure Linux|cbl mariner|mariner"]},
{q:"Name an Arch-based distribution.",hint:"Arch Linux itself does not count.",typo:1,t:[
"Manjaro","EndeavourOS|endeavour;SteamOS;CachyOS|cachy","Garuda;Artix;ArcoLinux|arco;BlackArch",
"Archcraft;Omarchy;Parabola;Antergos;RebornOS|reborn",
"ArchBang;Arch Linux ARM|archarm;Bluestar;Mabox;Archman;Obarun;Hyperbola;Crystal Linux|crystal;XeroLinux|xero;Anarchy"]},
{q:"Name a Debian-based distribution.",hint:"Built on Debian, directly or through Ubuntu. Debian itself does not count.",typo:1,t:[
"Ubuntu;Linux Mint|mint;Kali|kali linux","Pop!_OS|popos|pop;Raspberry Pi OS|raspbian;MX Linux|mx;elementary OS|elementary;Zorin OS|zorin",
"Kubuntu;Xubuntu;Lubuntu;Tails;Parrot|parrot os;Proxmox VE|proxmox;Deepin",
"antiX;Devuan;KDE neon|neon;LMDE|linux mint debian edition;Knoppix;Pardus;Ubuntu MATE;Ubuntu Studio;Ubuntu Budgie;PureOS;Whonix;Linux Lite;Peppermint",
"SparkyLinux|sparky;BunsenLabs;Q4OS;Trisquel;Kicksecure;Bodhi;Armbian;CrunchBang;siduction;Grml;DietPi;OpenMediaVault|omv;Rhino Linux|rhino;Vanilla OS|vanilla;TrueNAS SCALE|truenas"]},
{q:"Name a desktop environment.",hint:"A full desktop, not only a window manager.",typo:1,t:[
"GNOME;KDE Plasma|kde|plasma","Xfce;Cinnamon","MATE;LXQt;LXDE;Budgie;COSMIC","Pantheon;Deepin|dde|deepin desktop environment;Unity;Enlightenment;Phosh",
"Trinity|tde;CDE|common desktop environment;Lumina;Sugar;UKUI;Cutefish;EDE|equinox desktop environment;Moksha;GNOME Flashback"]},
{q:"Name a window manager or Wayland compositor.",hint:"Tiling, stacking or scrolling.",typo:1,t:[
"i3|i3wm|i3-gaps;Hyprland;Sway","bspwm;dwm;awesome|awesomewm;Openbox;KWin;niri",
"Xmonad;Qtile;Fluxbox;Mutter;river;Wayfire;labwc;IceWM","herbstluftwm;Xfwm|xfwm4;Compiz;Window Maker;FVWM|fvwm3;JWM;spectrwm;Weston;dwl;LeftWM;Metacity;Gamescope",
"twm;cwm;Marco;Muffin;AfterStep;Blackbox;Sawfish;Ratpoison;StumpWM;EXWM;wmii;Notion;evilwm;PekWM;berry;2bwm;Hikari;Cage;miracle-wm|miracle;SwayFX"]},
{q:"Name a package manager used on Linux.",hint:"System or app packages. Language tools like pip don't count.",t:[
"apt|apt-get;pacman","dnf;yum;Flatpak;Snap|snapd","dpkg;rpm;zypper;Portage|emerge;apk;Nix;Homebrew|brew;yay;paru",
"XBPS|xbps-install;Guix;aptitude;Nala;Pamac;rpm-ostree;eopkg;opkg",
"slackpkg;pkgtool|pkgtools;swupd;urpmi;pkgsrc;PackageKit|pkcon;Conary;Paludis|cave;Entropy|equo;cards;Sorcery;lunar"]},
{q:"Name a Unix shell that runs on Linux.",hint:"Something you could set as a login shell or script with.",t:[
"bash;zsh;fish","sh|bourne shell","dash;ksh|kornshell|korn shell;Nushell|nu;tcsh;csh|c shell;PowerShell|pwsh","ash|busybox ash|busybox sh;Elvish;Xonsh;mksh",
"yash;oksh;loksh;rc;es;Oils|osh|ysh|oil;Ion;Murex;posh;scsh;ngs;hush"]},
{q:"Name a terminal emulator.",hint:"The window your shell lives in.",typo:1,t:[
"kitty;Alacritty;GNOME Terminal;Konsole","foot;Ghostty;WezTerm;xterm;Xfce Terminal|xfce4-terminal","Terminator;st|suckless terminal;rxvt-unicode|urxvt;Tilix;Ptyxis;Warp",
"Guake;Yakuake;LXTerminal;QTerminal;Terminology;cool-retro-term;GNOME Console|kgx;Tabby;Hyper;Rio;Termite;MATE Terminal",
"rxvt;Black Box;Contour;sakura;Tilda;Deepin Terminal;Wave;Eterm;aterm;mlterm;ROXTerm;Extraterm"]},
{q:"Name a text editor that runs in the terminal.",hint:"No graphical window required.",t:[
"Vim;nano","Neovim|nvim;Emacs;vi","micro;Helix|hx","Kakoune|kak;ed;Pico;mcedit;joe",
"ex;ne;mg;Vis;nvi;Elvis;Amp;Zile;Jed;Tilde;dte;kilo;vile"]},
{q:"Name a filesystem Linux can mount.",hint:"On disk, in memory or over a network.",t:[
"ext4;NTFS;FAT32|fat|vfat|fat16","Btrfs;ext3;exFAT;XFS;ZFS","ext2;F2FS;tmpfs;NFS;SquashFS;ISO 9660|iso9660|isofs;ReiserFS;bcachefs",
"JFS;UDF;CIFS|smb|smbfs|samba;HFS+|hfsplus;OverlayFS|overlay;procfs|proc;sysfs;SSHFS;UFS;EROFS",
"ext;HFS;ramfs;devtmpfs;debugfs;configfs;Minix|minixfs;NILFS2|nilfs;OCFS2;GFS2;cramfs;romfs;JFFS2;UBIFS;9p|9pfs;CephFS|ceph;ADFS;AFFS;HPFS;BeFS;EFS;AFS;SysV"]},
{q:"Name a signal you can send to a Linux process.",hint:"With or without the SIG prefix.",t:[
"SIGKILL|kill;SIGTERM|term","SIGINT|int;SIGHUP|hup;SIGSTOP|stop;SIGSEGV|segv","SIGCONT|cont;SIGQUIT|quit;SIGUSR1|usr1;SIGABRT|abrt;SIGTSTP|tstp;SIGCHLD|chld",
"SIGUSR2|usr2;SIGPIPE|pipe;SIGALRM|alrm;SIGFPE|fpe;SIGILL|ill;SIGBUS|bus;SIGWINCH|winch;SIGTRAP|trap",
"SIGIOT|iot;SIGSTKFLT|stkflt;SIGTTIN|ttin;SIGTTOU|ttou;SIGURG|urg;SIGXCPU|xcpu;SIGXFSZ|xfsz;SIGVTALRM|vtalrm;SIGPROF|prof;SIGIO|io;SIGPOLL|poll;SIGPWR|pwr;SIGSYS|sys"]},
{q:"Name a directory that sits directly under /.",hint:"One found on a typical Linux system.",t:[
"/home;/etc;/usr","/bin;/var;/root;/boot;/tmp","/dev;/opt;/proc;/mnt","/lib;/sbin;/sys;/run;/media","/srv;/lib64;/lost+found;/lib32"]},
{q:"Name a bootloader that can start Linux.",hint:"Old and embedded ones count.",t:[
"GRUB|grub2","systemd-boot;rEFInd","LILO;Limine;Syslinux;U-Boot|das u-boot","EXTLINUX;ISOLINUX;EFI Boot Guard;Ventoy;Clover;iPXE;ZFSBootMenu",
"PXELINUX;LOADLIN;ELILO;Barebox;Petitboot;yaboot;SILO;zipl;BURG;gummiboot;Tow-Boot;LinuxBoot;shim"]},
{q:"Name an init system for Linux.",hint:"Whatever can be PID 1.",t:[
"systemd","OpenRC;SysVinit|sysv|sysv init|init","runit","s6;Upstart;dinit;BusyBox init|busybox",
"GNU Shepherd|shepherd;sinit;Finit;minit;initng;Epoch;nosh;tini;dumb-init;66"]},
{q:"Name a system or process monitor.",hint:"Terminal or graphical.",t:[
"htop;top;btop|btop++","ps;GNOME System Monitor|system monitor;free","Glances;bottom|btm;nvtop;iotop;Plasma System Monitor;bpytop;bashtop;atop",
"nmon;vmstat;iostat;iftop;nethogs;Mission Center;Conky;KSysGuard;powertop;uptime",
"mpstat;sar;pidstat;dstat;gotop;vtop;gtop;Zenith;Resources;s-tui;radeontop;kmon"]},
{q:"Name a command from GNU coreutils.",hint:"Spelling must be exact.",t:[
"ls;cp;mv;rm;cat;mkdir","echo;pwd;chmod;chown;touch;head;tail;df;du","rmdir;ln;wc;sort;date;whoami;dd;tee;uname;sleep;uniq;cut;tr",
"env;stat;sha256sum;md5sum;shred;seq;yes;id;sync;nproc;realpath;readlink;basename;dirname;printf;timeout;nohup;nice;split;groups;who;truncate;tac;test;true;false;base64",
"[;arch;b2sum;base32;basenc;chcon;chgrp;chroot;cksum;comm;csplit;dir;dircolors;expand;expr;factor;fmt;fold;hostid;install;join;link;logname;mkfifo;mknod;mktemp;nl;numfmt;od;paste;pathchk;pinky;pr;printenv;ptx;runcon;sha1sum;sha224sum;sha384sum;sha512sum;shuf;stdbuf;stty;sum;tsort;tty;unexpand;unlink;users;vdir"]},
{q:"Name a display manager (login screen).",hint:"Graphical or text based.",t:[
"SDDM;GDM|gdm3","LightDM","Ly;greetd;LXDM","SLiM;XDM;KDM;COSMIC Greeter;Plasma Login Manager|plasmalogin",
"emptty;lemurs;nodm;WDM;Entrance;CDM;tbsm"]},
{q:"Name a compression or archive tool on Linux.",hint:"Command-line or graphical.",t:[
"tar;zip;gzip|gunzip;unzip","7-Zip|7z|7za|7zz;xz;unrar;rar","bzip2;zstd|zstandard;Ark;File Roller;lz4","Brotli;pigz;cpio;ar;lzma;Xarchiver;PeaZip;Engrampa",
"lzip;lzop;compress|ncompress;pbzip2;pixz;zpaq;lrzip;zopfli;arj;lha;cabextract;bsdtar;rzip;atool;ouch"]},
{q:"Name a networking command-line tool.",hint:"Diagnose, transfer or configure.",t:[
"ping;ip;curl;ssh","wget;ifconfig;netstat;nmap","ss;dig;traceroute;nslookup;nc|netcat;rsync;scp;nmcli",
"tcpdump;mtr;whois;iw;iwctl;nmtui;sftp;telnet;ftp;host;arp;route;iptables;nft|nftables;ufw;tailscale;iperf|iperf3",
"tracepath;ethtool;iwconfig;socat;tshark;ncat;arping;aria2c|aria2;HTTPie;firewall-cmd;wg|wireguard;ngrep;masscan;hping3;speedtest-cli;lftp;bmon;resolvectl;iftop;nethogs"]},
{q:"Name an AUR helper.",hint:"Current or discontinued.",t:[
"yay","paru","pamac;yaourt","pikaur;trizen;pacaur;aurutils","aurman;aura;pakku;rua;amethyst|ame;bauh"]},
{q:"Name a command ending in ctl that ships with systemd.",hint:"Type the whole command.",t:[
"systemctl","journalctl","hostnamectl;timedatectl;loginctl","localectl;networkctl;resolvectl;bootctl;coredumpctl;machinectl",
"busctl;userdbctl;homectl;portablectl;oomctl;varlinkctl;importctl;updatectl"]},
{q:"Name a Linux file manager.",hint:"Graphical or terminal.",typo:1,t:[
"Nautilus|gnome files;Dolphin;Thunar","Nemo;PCManFM;ranger;Midnight Commander|mc","Caja;Yazi;nnn;lf;Krusader","Double Commander;vifm;Konqueror;SpaceFM;PCManFM-Qt;COSMIC Files;superfile",
"ROX-Filer|rox;xplr;broot;Clifm;Sunflower;4Pane;Pantheon Files;Deepin File Manager;joshuto;felix;Xfe;emelFM2;GNOME Commander;walk"]}
];
