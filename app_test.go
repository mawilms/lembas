package main

import (
	"context"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"

	"github.com/wailsapp/wails/v3/pkg/application"
)

func setStartupPaths(t *testing.T, homeDir, configDir string) {
	t.Helper()

	if runtime.GOOS == "windows" {
		t.Setenv("USERPROFILE", homeDir)
		t.Setenv("APPDATA", configDir)
		return
	}

	t.Setenv("HOME", homeDir)
	t.Setenv("XDG_CONFIG_HOME", configDir)
}

func createStartupPaths(t *testing.T) (string, string) {
	t.Helper()

	baseDir := t.TempDir()
	homeDir := filepath.Join(baseDir, "home")
	configDir := filepath.Join(baseDir, "config")
	if err := os.MkdirAll(homeDir, os.ModePerm); err != nil {
		t.Fatalf("create home directory: %v", err)
	}
	if err := os.MkdirAll(configDir, os.ModePerm); err != nil {
		t.Fatalf("create config directory: %v", err)
	}

	setStartupPaths(t, homeDir, configDir)
	return homeDir, configDir
}

func TestAppServiceStartup(t *testing.T) {
	homeDir, configDir := createStartupPaths(t)
	app := NewApp(nil)

	if err := app.ServiceStartup(context.Background(), application.ServiceOptions{}); err != nil {
		t.Fatalf("ServiceStartup() error = %v", err)
	}

	if app.settings.DataDirectory != filepath.Join(configDir, "lembas") {
		t.Errorf("DataDirectory = %q, want %q", app.settings.DataDirectory, filepath.Join(configDir, "lembas"))
	}
	wantAddonsDir := filepath.Join(homeDir, "Documents", "The Lord of the Rings Online", "Plugins")
	if app.settings.AddonDirectory != wantAddonsDir {
		t.Errorf("AddonDirectory = %q, want %q", app.settings.AddonDirectory, wantAddonsDir)
	}
	if app.addonModel == nil || app.installer == nil || app.api == nil {
		t.Error("ServiceStartup() did not initialize all dependencies")
	}
}

func TestAppServiceStartupReturnsSetupErrors(t *testing.T) {
	t.Run("addons directory", func(t *testing.T) {
		homeDir, _ := createStartupPaths(t)
		if err := os.WriteFile(filepath.Join(homeDir, "Documents"), []byte("not a directory"), 0o600); err != nil {
			t.Fatalf("create conflicting Documents file: %v", err)
		}

		app := NewApp(nil)
		err := app.ServiceStartup(context.Background(), application.ServiceOptions{})
		if err == nil || !strings.Contains(err.Error(), "create addons directory") {
			t.Fatalf("ServiceStartup() error = %v, want addons directory error", err)
		}
		if app.addonModel != nil {
			t.Error("ServiceStartup() assigned dependencies after setup failed")
		}
	})

	t.Run("app data directory", func(t *testing.T) {
		baseDir := t.TempDir()
		homeDir := filepath.Join(baseDir, "home")
		configFile := filepath.Join(baseDir, "config")
		if err := os.MkdirAll(homeDir, os.ModePerm); err != nil {
			t.Fatalf("create home directory: %v", err)
		}
		if err := os.WriteFile(configFile, []byte("not a directory"), 0o600); err != nil {
			t.Fatalf("create conflicting config file: %v", err)
		}
		setStartupPaths(t, homeDir, configFile)

		app := NewApp(nil)
		err := app.ServiceStartup(context.Background(), application.ServiceOptions{})
		if err == nil || !strings.Contains(err.Error(), "create app data directory") {
			t.Fatalf("ServiceStartup() error = %v, want app data directory error", err)
		}
	})

	t.Run("database", func(t *testing.T) {
		_, configDir := createStartupPaths(t)
		lembasDir := filepath.Join(configDir, "lembas")
		if err := os.MkdirAll(filepath.Join(lembasDir, "db.sqlite"), os.ModePerm); err != nil {
			t.Fatalf("create conflicting database directory: %v", err)
		}

		app := NewApp(nil)
		err := app.ServiceStartup(context.Background(), application.ServiceOptions{})
		if err == nil || !strings.Contains(err.Error(), "set up database") {
			t.Fatalf("ServiceStartup() error = %v, want database error", err)
		}
	})
}
