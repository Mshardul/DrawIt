package fsx

import (
	"go/ast"
	"go/parser"
	"go/token"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

var forbidden = map[string]map[string]bool{
	"os": set("Open", "OpenFile", "OpenRoot", "Create", "CreateTemp", "MkdirTemp", "Stat", "Lstat", "ReadFile", "WriteFile",
		"ReadDir", "Mkdir", "MkdirAll", "Remove", "RemoveAll", "Rename", "Chmod", "Chtimes", "Truncate", "Symlink", "Link", "Readlink", "CopyFS", "DirFS"),
	"filepath": set("EvalSymlinks", "Walk", "WalkDir", "Glob"),
	"ioutil":   set("ReadFile", "WriteFile", "ReadDir", "TempFile", "TempDir"),
}

func set(names ...string) map[string]bool {
	m := map[string]bool{}
	for _, n := range names {
		m[n] = true
	}
	return m
}

func TestOnlyTheLayerTouchesTheFilesystem(t *testing.T) {
	for _, dir := range []string{"../server", "../prefs", "../../cmd/drawit"} {
		files, err := filepath.Glob(filepath.Join(dir, "*.go"))
		if err != nil || len(files) == 0 {
			t.Fatalf("no sources in %s: %v", dir, err)
		}
		for _, file := range files {
			if strings.HasSuffix(file, "_test.go") {
				continue
			}
			checkFile(t, file)
		}
	}
}

func checkFile(t *testing.T, file string) {
	t.Helper()
	src, err := os.ReadFile(file)
	if err != nil {
		t.Fatal(err)
	}
	fset := token.NewFileSet()
	parsed, err := parser.ParseFile(fset, file, src, 0)
	if err != nil {
		t.Fatal(err)
	}
	ast.Inspect(parsed, func(n ast.Node) bool {
		sel, ok := n.(*ast.SelectorExpr)
		if !ok {
			return true
		}
		pkg, ok := sel.X.(*ast.Ident)
		if ok && pkg.Obj == nil && forbidden[pkg.Name][sel.Sel.Name] {
			t.Errorf("%s calls %s.%s; use the filesystem layer", fset.Position(sel.Pos()), pkg.Name, sel.Sel.Name)
		}
		return true
	})
}
