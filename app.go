package main

import (
	"context"
	"fmt"
	"os"
	"path/filepath"

	"github.com/mawilms/lembas/internal"
	"github.com/wailsapp/wails/v3/pkg/application"
)

type App struct {
	wailsApp     *application.App
	settings     internal.Settings
	addonModel   internal.DatabaseInterface
	installer    internal.InstallerInterface
	api          internal.ApiInterface
	localAddons  map[int]internal.Addon
	remoteAddons map[int]internal.Addon
}

func NewApp(wailsApp *application.App) *App {
	return &App{wailsApp: wailsApp}
}

func (a *App) ServiceStartup(_ context.Context, _ application.ServiceOptions) error {
	userDirectory := internal.UserDirectory{}
	addonsDirectory, err := userDirectory.CreateAddonsDir()
	if err != nil {
		return fmt.Errorf("create addons directory: %w", err)
	}

	appDataDirectory := internal.AppDataDirectory{}
	if err := appDataDirectory.CreateLembasDir(); err != nil {
		return fmt.Errorf("create app data directory: %w", err)
	}

	lembasDirectory, err := appDataDirectory.GetLembasDir()
	if err != nil {
		return fmt.Errorf("get app data directory: %w", err)
	}

	settings := internal.Settings{
		FavoritesUrl:   "https://api.lotrointerface.com/fav/plugincompendium.xml",
		BaseUrl:        "https://www.lotrointerface.com/downloads",
		DownloadPath:   os.TempDir(),
		DataDirectory:  lembasDirectory,
		AddonDirectory: addonsDirectory}
	if err = internal.WriteSettings(settings, lembasDirectory); err != nil {
		return fmt.Errorf("write settings: %w", err)
	}

	database := &internal.Database{DbUrl: filepath.Join(lembasDirectory, "db.sqlite")}
	if err = database.SetupDb(); err != nil {
		return fmt.Errorf("set up database: %w", err)
	}

	a.settings = settings
	a.addonModel = database
	a.installer = &internal.Installer{}
	a.api = &internal.Api{
		Url: settings.FavoritesUrl,
	}

	return nil
}
