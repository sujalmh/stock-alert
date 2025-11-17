import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Mail, Bell, Settings, Plus, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";

function QuoteRow({ symbol }: { symbol: string }) {
  const q = useQuery({ queryKey: ["quote", symbol], queryFn: () => endpoints.getQuote(symbol) });
  const isPositive = (q.data?.changePct ?? 0) >= 0;
  return (
    <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-4">
        <div>
          <div className="font-semibold">{symbol}</div>
          <div className="text-sm text-muted-foreground">{q.data?.name || ""}</div>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <div className="text-right">
          <div className="font-semibold">{q.data?.price ? `$${q.data.price.toFixed(2)}` : '-'}</div>
          <div className={`text-sm flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
            {q.data?.changePct ? `${q.data.changePct.toFixed(2)}%` : '-'}
          </div>
        </div>
      </div>
    </div>
  );
}

const Dashboard = () => {
  const summaryQ = useQuery({ queryKey: ["dashboard"], queryFn: endpoints.dashboardSummary });
  const watchlistQ = useQuery({ queryKey: ["watchlist"], queryFn: endpoints.listWatchlist });
  const recentQ = useQuery({ queryKey: ["recentAlerts"], queryFn: endpoints.recentAlerts });

  const totalStocks = summaryQ.data?.totalStocks ?? 0;
  const alertsSent = summaryQ.data?.alertsSent ?? 0;
  const activeAlerts = summaryQ.data?.activeAlerts ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Monitor your stock alerts and portfolio performance</p>
          </div>
          <div className="flex gap-2">
            <Link to="/stocks">
              <Button className="bg-gradient-primary hover:bg-primary-hover">
                <Plus className="h-4 w-4 mr-2" />
                Add Stocks
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-card shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Watched Stocks</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStocks}</div>
              <p className="text-xs text-muted-foreground">as of now</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alerts Sent</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{alertsSent}</div>
              <p className="text-xs text-muted-foreground">all time</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeAlerts}</div>
              <p className="text-xs text-muted-foreground">currently monitoring</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-card shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portfolio Impact</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">--</div>
              <p className="text-xs text-muted-foreground">placeholder</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Watched Stocks */}
          <div className="lg:col-span-2">
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-primary" />
                  Your Watched Stocks
                </CardTitle>
                <CardDescription>
                  Stocks you're currently receiving alerts for
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(watchlistQ.data || []).map((w) => (
                    <QuoteRow key={w.id} symbol={w.symbol} />
                  ))}
                  {watchlistQ.data && watchlistQ.data.length === 0 && (
                    <div className="text-sm text-muted-foreground">No stocks yet. Add some to your watchlist.</div>
                  )}
                </div>
                
                <div className="mt-6 pt-4 border-t">
                  <Link to="/stocks">
                    <Button variant="outline" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add More Stocks
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Alerts */}
          <div>
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="h-5 w-5 mr-2 text-primary" />
                  Recent Alerts
                </CardTitle>
                <CardDescription>
                  Latest notifications sent to your email
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(recentQ.data || []).map((a) => (
                    <div key={a.id} className="p-3 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">{a.symbol}</Badge>
                        <span className="text-xs text-muted-foreground">{new Date(a.sentAt).toLocaleString()}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{`Triggered at $${a.priceAtTrigger}`}</div>
                    </div>
                  ))}
                  {recentQ.data && recentQ.data.length === 0 && (
                    <div className="text-sm text-muted-foreground">No recent alerts.</div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Alert Performance */}
            <Card className="mt-6 shadow-medium">
              <CardHeader>
                <CardTitle className="text-lg">Alert Performance</CardTitle>
                <CardDescription>
                  How well your alerts are performing (coming soon)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Accuracy Rate</span>
                      <span>--</span>
                    </div>
                    <Progress value={0} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
