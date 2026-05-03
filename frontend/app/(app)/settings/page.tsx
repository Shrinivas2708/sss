"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSettingsStore, defaultSettings } from "@/stores/settings-store";
import { useTheme } from "next-themes";
import { Save, RotateCcw, Server, Zap, Palette } from "lucide-react";

export default function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  const { theme, setTheme } = useTheme();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (confirm("Reset all settings to defaults?")) {
      resetSettings();
      handleSave();
    }
  };

  const SettingInput = ({
    label,
    description,
    value,
    onChange,
  }: {
    label: string;
    description?: string;
    value: string | number;
    onChange: (val: string | number) => void;
  }) => (
    <div className="space-y-2">
      <div>
        <Label className="text-base font-medium">{label}</Label>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      <Input
        value={value}
        onChange={(e) =>
          onChange(
            label.includes("Timeout")
              ? parseInt(e.target.value) || 0
              : e.target.value,
          )
        }
        className="font-mono text-sm"
      />
    </div>
  );

  const ToggleSetting = ({
    label,
    description,
    checked,
    onChange,
  }: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <div className="flex items-center justify-between py-3 px-3 rounded-lg border hover:bg-muted/50 transition">
      <div>
        <p className="font-medium text-sm">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Configure ApiLabs to your preferences
          </p>
        </div>

        {/* Success Message */}
        {saved && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg text-green-800 dark:text-green-200 text-sm">
            ✓ Settings saved successfully
          </div>
        )}

        <Tabs defaultValue="servers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="servers" className="flex items-center gap-2">
              <Server size={16} />
              <span className="hidden sm:inline">Servers</span>
            </TabsTrigger>
            <TabsTrigger value="behavior" className="flex items-center gap-2">
              <Zap size={16} />
              <span className="hidden sm:inline">Behavior</span>
            </TabsTrigger>
            <TabsTrigger value="ui" className="flex items-center gap-2">
              <Palette size={16} />
              <span className="hidden sm:inline">UI</span>
            </TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          {/* Servers Tab */}
          <TabsContent value="servers">
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Server URLs</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Configure the URLs for your backend servers
                </p>
              </div>

              <div className="space-y-4">
                <SettingInput
                  label="REST API Base URL"
                  description="Main backend API endpoint"
                  value={settings.apiBaseUrl}
                  onChange={(val) =>
                    updateSettings({ apiBaseUrl: String(val) })
                  }
                />

                <SettingInput
                  label="GraphQL URL"
                  description="GraphQL server endpoint"
                  value={settings.graphqlUrl}
                  onChange={(val) =>
                    updateSettings({ graphqlUrl: String(val) })
                  }
                />

                <SettingInput
                  label="WebSocket URL"
                  description="WebSocket server endpoint"
                  value={settings.websocketUrl}
                  onChange={(val) =>
                    updateSettings({ websocketUrl: String(val) })
                  }
                />

                <SettingInput
                  label="SSE URL"
                  description="Server-Sent Events endpoint"
                  value={settings.sseUrl}
                  onChange={(val) => updateSettings({ sseUrl: String(val) })}
                />

                <SettingInput
                  label="Socket.io URL"
                  description="Socket.io server endpoint"
                  value={settings.socketioUrl}
                  onChange={(val) =>
                    updateSettings({ socketioUrl: String(val) })
                  }
                />
              </div>

              <div className="pt-4 flex gap-2">
                <Button
                  onClick={() => {
                    updateSettings({
                      apiBaseUrl: defaultSettings.apiBaseUrl,
                      graphqlUrl: defaultSettings.graphqlUrl,
                      websocketUrl: defaultSettings.websocketUrl,
                      sseUrl: defaultSettings.sseUrl,
                      socketioUrl: defaultSettings.socketioUrl,
                    });
                    handleSave();
                  }}
                  variant="outline"
                >
                  <RotateCcw size={16} className="mr-2" />
                  Reset to Defaults
                </Button>
                <Button onClick={handleSave}>
                  <Save size={16} className="mr-2" />
                  Save Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Behavior Tab */}
          <TabsContent value="behavior">
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">Request Behavior</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Configure how requests are handled
                </p>
              </div>

              <div className="space-y-3">
                <ToggleSetting
                  label="Auto-save Requests"
                  description="Automatically save requests to collection"
                  checked={settings.autoSaveRequests}
                  onChange={(val) => updateSettings({ autoSaveRequests: val })}
                />

                <ToggleSetting
                  label="Prettify Response"
                  description="Format JSON responses with indentation"
                  checked={settings.prettifyResponse}
                  onChange={(val) => updateSettings({ prettifyResponse: val })}
                />

                <ToggleSetting
                  label="Show Request Timing"
                  description="Display request duration and timing details"
                  checked={settings.showRequestTiming}
                  onChange={(val) => updateSettings({ showRequestTiming: val })}
                />

                <ToggleSetting
                  label="Log Requests"
                  description="Log all requests to browser console"
                  checked={settings.logRequests}
                  onChange={(val) => updateSettings({ logRequests: val })}
                />
              </div>

              <div className="pt-4 space-y-4">
                <SettingInput
                  label="Request Timeout (ms)"
                  description="Maximum time to wait for a response"
                  value={settings.requestTimeout}
                  onChange={(val) =>
                    updateSettings({ requestTimeout: Number(val) })
                  }
                />

                <Button onClick={handleSave}>
                  <Save size={16} className="mr-2" />
                  Save Settings
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* UI Tab */}
          <TabsContent value="ui">
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">User Interface</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Customize the appearance
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium mb-3 block">
                    Theme
                  </Label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["light", "dark", "system"] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => {
                          setTheme(t);
                          updateSettings({ theme: t });
                          handleSave();
                        }}
                        className={`p-4 rounded-lg border-2 transition capitalize font-medium ${
                          (theme || "system") === t
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-950 text-blue-900 dark:text-blue-100"
                            : "border-muted hover:border-muted-foreground"
                        }`}
                      >
                        {t === "light" && "☀️"}
                        {t === "dark" && "🌙"}
                        {t === "system" && "💻"}
                        <div className="text-sm mt-2">{t}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <Card className="p-6 space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-4">About ApiLabs</h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-semibold mb-2">Version</p>
                  <p className="text-muted-foreground">1.0.0</p>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-semibold mb-2">Description</p>
                  <p className="text-muted-foreground">
                    A powerful API testing tool supporting REST, GraphQL,
                    WebSocket, SSE, and Socket.io
                  </p>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-semibold mb-2">Features</p>
                  <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                    <li>REST API testing with full HTTP support</li>
                    <li>GraphQL query builder and explorer</li>
                    <li>Real-time WebSocket connections</li>
                    <li>Server-Sent Events (SSE) streaming</li>
                    <li>Socket.io chat and messaging</li>
                    <li>Request/Response history</li>
                    <li>Collections and environments</li>
                  </ul>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="font-semibold mb-2">Default Settings</p>
                  <code className="text-xs bg-background p-3 rounded block overflow-auto max-h-48">
                    {JSON.stringify(defaultSettings, null, 2)}
                  </code>
                </div>
              </div>

              <Button
                onClick={handleReset}
                variant="destructive"
                className="w-full"
              >
                <RotateCcw size={16} className="mr-2" />
                Reset All Settings to Defaults
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
