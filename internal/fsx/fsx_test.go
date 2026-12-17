package fsx

import (
	"errors"
	"io/fs"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func openTemp(t *testing.T) (*Root, string) {
	t.Helper()
	dir := t.TempDir()
	root, err := Open(dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = root.Close() })
	return root, dir
}

func TestReplaceWritesWholeFileAndLeavesNoTemp(t *testing.T) {
	root, dir := openTemp(t)
	if err := os.WriteFile(filepath.Join(dir, "a.kdl"), []byte("old"), 0o644); err != nil {
		t.Fatal(err)
	}
	err := root.Update(func(tx *Tx) error { return tx.Replace("a.kdl", []byte("new")) })
	if err != nil {
		t.Fatal(err)
	}
	got, err := root.ReadFile("a.kdl")
	if err != nil || string(got) != "new" {
		t.Fatalf("read = %q, %v", got, err)
	}
	entries, _ := os.ReadDir(dir)
	if len(entries) != 1 {
		t.Fatalf("folder holds %d entries, want 1", len(entries))
	}
}

func TestCreateRefusesAnExistingName(t *testing.T) {
	root, _ := openTemp(t)
	create := func(data string) error {
		return root.Update(func(tx *Tx) error { return tx.Create("a.kdl", []byte(data)) })
	}
	if err := create("first"); err != nil {
		t.Fatal(err)
	}
	if err := create("second"); !errors.Is(err, fs.ErrExist) {
		t.Fatalf("second create = %v, want exist", err)
	}
	got, _ := root.ReadFile("a.kdl")
	if string(got) != "first" {
		t.Fatalf("content = %q, want first", got)
	}
}

func TestWritesStayInsideTheFolder(t *testing.T) {
	root, dir := openTemp(t)
	outside := t.TempDir()
	if err := os.Symlink(outside, filepath.Join(dir, "link")); err != nil {
		t.Skip("symlinks unavailable")
	}
	for _, p := range []string{"../escape.kdl", "link/escape.kdl"} {
		err := root.Update(func(tx *Tx) error { return tx.Replace(p, []byte("x")) })
		if err == nil {
			t.Errorf("Replace(%q) succeeded", p)
		}
	}
	if entries, _ := os.ReadDir(outside); len(entries) != 0 {
		t.Fatalf("outside folder holds %d entries", len(entries))
	}
}

func TestUpdateSerialisesAcrossHandlesOfOneFolder(t *testing.T) {
	_, dir := openTemp(t)
	a, err := Open(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = a.Close() }()
	b, err := Open(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = b.Close() }()
	var inside, overlap atomic.Int32
	var wg sync.WaitGroup
	for _, root := range []*Root{a, b, a, b} {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_ = root.Update(func(*Tx) error {
				if inside.Add(1) > 1 {
					overlap.Add(1)
				}
				time.Sleep(5 * time.Millisecond)
				inside.Add(-1)
				return nil
			})
		}()
	}
	wg.Wait()
	if overlap.Load() != 0 {
		t.Fatal("two updates ran at once")
	}
}

func TestMutationsWork(t *testing.T) {
	root, _ := openTemp(t)
	err := root.Update(func(tx *Tx) error {
		if err := tx.Mkdir("p"); err != nil {
			return err
		}
		if err := tx.Create("p/a.kdl", []byte("a")); err != nil {
			return err
		}
		if err := tx.Rename("p/a.kdl", "p/b.kdl"); err != nil {
			return err
		}
		if err := tx.Mkdir("p"); !errors.Is(err, fs.ErrExist) {
			t.Errorf("second Mkdir = %v, want exist", err)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := root.Stat("p/b.kdl"); err != nil {
		t.Fatal(err)
	}
	if err := root.Update(func(tx *Tx) error { return tx.RemoveAll("p") }); err != nil {
		t.Fatal(err)
	}
	if _, err := root.Stat("p"); !errors.Is(err, fs.ErrNotExist) {
		t.Fatalf("stat after RemoveAll = %v", err)
	}
}

func TestOpenCreatingMakesTheFolder(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "a", "b")
	root, err := OpenCreating(dir)
	if err != nil {
		t.Fatal(err)
	}
	_ = root.Close()
	if info, err := os.Stat(dir); err != nil || !info.IsDir() {
		t.Fatalf("folder missing: %v", err)
	}
}

func TestIsTempMatchesOnlyTheWritePattern(t *testing.T) {
	cases := map[string]bool{
		".a.kdl.tmp-0123456789ab": true,
		".a.kdl.tmp-0123456789a":  false,
		".a.kdl.tmp-0123456789AB": false,
		"a.kdl.tmp-0123456789ab":  false,
		".tmp-0123456789ab":       false,
		"a.kdl":                   false,
	}
	for name, want := range cases {
		if got := IsTemp(name); got != want {
			t.Errorf("IsTemp(%q) = %v, want %v", name, got, want)
		}
	}
}
