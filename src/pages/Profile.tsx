import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Edit2, Save, Moon, Sun } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { mockUser } from "@/data/mockData";
import { useAuth } from "@/context/AuthContext";

const Profile = () => {
  const { email: registeredEmail } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(mockUser.name);
  const [bio, setBio] = useState(mockUser.bio);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <div className="container py-8 space-y-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-muted-foreground">Manage your account settings</p>
      </motion.div>

      {/* Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-lg font-semibold text-primary">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 text-center sm:text-left">
              {editing ? (
                <div className="space-y-3">
                  <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
                  <div><Label>Bio</Label><Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={2} /></div>
                  <div className="space-y-1">
                    <Label>Registered Email</Label>
                    <p className="text-sm text-muted-foreground border rounded-md px-3 py-2 bg-muted/40">
                      {registeredEmail ?? "No registered email"}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-bold">{name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {registeredEmail ?? "No registered email"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">{bio}</p>
                </>
              )}
              <Button variant={editing ? "default" : "outline"} size="sm" className="mt-4 gap-2" onClick={() => setEditing(!editing)}>
                {editing ? <><Save className="h-4 w-4" /> Save</> : <><Edit2 className="h-4 w-4" /> Edit Profile</>}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dark Mode */}
      <Card>
        <CardContent className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {dark ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-accent" />}
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className="text-sm text-muted-foreground">Toggle dark theme</p>
            </div>
          </div>
          <Switch checked={dark} onCheckedChange={setDark} />
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Travel Preferences</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {mockUser.preferences.map((p) => (
            <Badge key={p} variant="secondary" className="text-sm">{p}</Badge>
          ))}
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Travel Stats</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {Object.entries(mockUser.stats).map(([k, v]) => (
              <div key={k}>
                <p className="text-2xl font-bold text-primary">{v}</p>
                <p className="text-xs text-muted-foreground capitalize">{k}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
