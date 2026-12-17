// Package fsx is the only way the server touches the disk. A Root confines every path to one
// opened folder, and Update serialises every mutation in that folder.
package fsx

import (
	"crypto/rand"
	"encoding/hex"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"strings"
	"sync"
)

var (
	locksMu sync.Mutex
	locks   = map[string]*sync.Mutex{}
)

// Every handle on one folder shares one lock, however many times the folder is opened.
func lockFor(dir string) *sync.Mutex {
	key := Resolve(dir)
	locksMu.Lock()
	defer locksMu.Unlock()
	if locks[key] == nil {
		locks[key] = &sync.Mutex{}
	}
	return locks[key]
}

type reader struct{ root *os.Root }

type Root struct {
	reader
	dir  string
	lock *sync.Mutex
}

// Tx is the view of a Root inside Update, where the lock is held.
type Tx struct{ reader }

func Open(dir string) (*Root, error) {
	root, err := os.OpenRoot(dir)
	if err != nil {
		return nil, err
	}
	return &Root{reader: reader{root}, dir: dir, lock: lockFor(dir)}, nil
}

func OpenCreating(dir string) (*Root, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	return Open(dir)
}

func (r *Root) Close() error { return r.root.Close() }

func (r *Root) Dir() string { return r.dir }

// Update runs fn with the folder's lock held, so a check and the change that follows it never interleave with another change.
func (r *Root) Update(fn func(*Tx) error) error {
	r.lock.Lock()
	defer r.lock.Unlock()
	return fn(&Tx{reader: r.reader})
}

func (r reader) Open(p string) (*os.File, error)     { return r.root.Open(p) }
func (r reader) Stat(p string) (fs.FileInfo, error)  { return r.root.Stat(p) }
func (r reader) Lstat(p string) (fs.FileInfo, error) { return r.root.Lstat(p) }
func (r reader) FS() fs.FS                           { return r.root.FS() }

func (r reader) ReadDir(p string) ([]fs.DirEntry, error) { return fs.ReadDir(r.root.FS(), p) }

func (r reader) ReadFile(p string) ([]byte, error) { return fs.ReadFile(r.root.FS(), p) }

func (t *Tx) Mkdir(p string) error { return t.root.Mkdir(p, 0o755) }

func (t *Tx) Remove(p string) error { return t.root.Remove(p) }

func (t *Tx) RemoveAll(p string) error { return t.root.RemoveAll(p) }

func (t *Tx) Rename(from, to string) error { return t.root.Rename(from, to) }

// Create writes a new file and fails with fs.ErrExist when the name is taken.
func (t *Tx) Create(p string, data []byte) error {
	f, err := t.root.OpenFile(p, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o644)
	if err != nil {
		return err
	}
	err = writeAndClose(f, data)
	if err != nil {
		_ = t.root.Remove(p)
	}
	return err
}

// Replace swaps the file's content in one rename, so a reader sees the old or the new bytes and never a mix.
func (t *Tx) Replace(p string, data []byte) error {
	tmp, err := tempName(p)
	if err != nil {
		return err
	}
	f, err := t.root.OpenFile(tmp, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o644)
	if err != nil {
		return err
	}
	err = writeAndClose(f, data)
	if err == nil {
		err = t.root.Rename(tmp, p)
	}
	if err != nil {
		_ = t.root.Remove(tmp)
	}
	return err
}

func writeAndClose(f *os.File, data []byte) error {
	_, err := f.Write(data)
	if err == nil {
		err = f.Sync()
	}
	if closeErr := f.Close(); err == nil {
		err = closeErr
	}
	return err
}

func tempName(p string) (string, error) {
	var suffix [6]byte
	if _, err := rand.Read(suffix[:]); err != nil {
		return "", err
	}
	return path.Join(path.Dir(p), "."+path.Base(p)+".tmp-"+hex.EncodeToString(suffix[:])), nil
}

// IsTemp reports whether a name is the temp file of a write in progress.
func IsTemp(name string) bool {
	rest, ok := strings.CutPrefix(name, ".")
	if !ok {
		return false
	}
	base, hexPart, ok := strings.Cut(rest, ".tmp-")
	if !ok || base == "" || strings.Contains(base, ".tmp-") || len(hexPart) != 12 {
		return false
	}
	for _, c := range hexPart {
		if (c < '0' || c > '9') && (c < 'a' || c > 'f') {
			return false
		}
	}
	return true
}

// StatPath describes a path named by the author before any folder is opened.
func StatPath(abs string) (fs.FileInfo, error) { return os.Stat(abs) }

// EvalSymlinks resolves every link in a path named by the author.
func EvalSymlinks(p string) (string, error) { return filepath.EvalSymlinks(p) }

// Resolve returns the absolute path with links resolved, or the cleaned absolute path when it does not exist.
func Resolve(p string) string {
	if p == "" {
		return ""
	}
	abs, err := filepath.Abs(p)
	if err != nil {
		return filepath.Clean(p)
	}
	resolved, err := filepath.EvalSymlinks(abs)
	if err != nil {
		return filepath.Clean(abs)
	}
	return filepath.Clean(resolved)
}

// MkdirAll creates a folder and its parents when the author opens the library.
func MkdirAll(dir string) error { return os.MkdirAll(dir, 0o755) }
