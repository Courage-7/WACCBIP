
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTheme } from "@/contexts/ThemeContext";
import { Monitor, Moon, Sun, Palette, Layout } from "lucide-react";

const AppearanceSettings = () => {
  const { theme, colorScheme, density, setTheme, setColorScheme, setDensity } = useTheme();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Palette className="w-5 h-5" />
          <span>Appearance Settings</span>
        </CardTitle>
        <CardDescription>
          Customize the look and feel of your dashboard
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Theme Toggle */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Theme</Label>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="dark-mode"
                checked={theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
              <Label htmlFor="dark-mode" className="flex items-center space-x-2">
                {theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                <span>{theme === "dark" ? "Dark" : "Light"} Mode</span>
              </Label>
            </div>
          </div>
        </div>

        {/* Color Scheme */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Color Scheme</Label>
          <ToggleGroup
            type="single"
            value={colorScheme}
            onValueChange={(value) => value && setColorScheme(value as any)}
            className="justify-start"
          >
            <ToggleGroupItem value="blue" className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Blue</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="green" className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Green</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="purple" className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span>Purple</span>
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Density */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Layout Density</Label>
          <ToggleGroup
            type="single"
            value={density}
            onValueChange={(value) => value && setDensity(value as any)}
            className="justify-start"
          >
            <ToggleGroupItem value="compact" className="flex items-center space-x-2">
              <Layout className="w-4 h-4" />
              <span>Compact</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="comfortable" className="flex items-center space-x-2">
              <Layout className="w-4 h-4" />
              <span>Comfortable</span>
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </CardContent>
    </Card>
  );
};

export default AppearanceSettings;
