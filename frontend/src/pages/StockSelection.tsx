import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search as SearchIcon, TrendingUp, TrendingDown, Star, Plus } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";
import { useNavigate } from "react-router-dom";

const StockSelection = () => {
  const [selectedStocks, setSelectedStocks] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Debounced search
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(searchTerm.trim()), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const searchQ = useQuery({
    queryKey: ["search", debounced],
    queryFn: () => debounced ? endpoints.searchStocks(debounced) : Promise.resolve([]),
  });

  const addWatch = useMutation({ mutationFn: (s: string) => endpoints.addWatchlist(s) });

  const handleStockToggle = (symbol: string) => {
    setSelectedStocks(prev => prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol]);
  };

  const saveSelection = async () => {
    for (const s of selectedStocks) {
      try { await addWatch.mutateAsync(s); } catch {}
    }
  };

  const StockCard = ({ stock }: { stock: any }) => {
    const isSelected = selectedStocks.includes(stock.symbol);
    const change = stock.change ?? 0;
    const isPositive = typeof change === 'number' ? change >= 0 : String(change).startsWith('+');

    return (
      <Card className={`cursor-pointer transition-all duration-200 hover:shadow-medium ${isSelected ? 'ring-2 ring-primary bg-primary/5' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => handleStockToggle(stock.symbol)}
              />
              <div>
                <div className="font-semibold text-lg">{stock.symbol}</div>
                <div className="text-sm text-muted-foreground">{stock.name}</div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleStockToggle(stock.symbol)}
            >
              {isSelected ? <Star className="h-4 w-4 fill-primary text-primary" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
          {/* Price info fetched when viewing details page; here we only list */}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Select Your Stocks</h1>
          <p className="text-muted-foreground">Search and add stocks to your watchlist, then set alerts</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search for stocks by symbol or company name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          {debounced && (
            <div className="text-xs text-muted-foreground mt-2">{searchQ.isLoading ? 'Searching...' : `${searchQ.data?.length ?? 0} results`}</div>
          )}
        </div>

        {/* Selected Stocks Summary */}
        {selectedStocks.length > 0 && (
          <Card className="mb-8 bg-gradient-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2 text-primary" />
                Selected Stocks ({selectedStocks.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {selectedStocks.map(symbol => (
                  <Badge key={symbol} variant="default" className="px-3 py-1">
                    {symbol}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-3 mt-4">
                <Button className="bg-gradient-primary hover:bg-primary-hover" onClick={saveSelection} disabled={addWatch.isPending}>
                  {addWatch.isPending ? 'Saving...' : 'Save Selection'}
                </Button>
                <Button variant="outline" onClick={() => navigate(`/alerts?symbols=${selectedStocks.join(',')}`)}>
                  Continue to Alert Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results or suggestions */}
        <Tabs defaultValue="results" className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-2">
            <TabsTrigger value="results">Search Results</TabsTrigger>
            <TabsTrigger value="popular">Popular</TabsTrigger>
          </TabsList>

          <TabsContent value="results" className="space-y-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(searchQ.data || []).map((stock: any, idx: number) => (
                <StockCard key={idx} stock={stock} />
              ))}
              {debounced && (searchQ.data?.length ?? 0) === 0 && !searchQ.isLoading && (
                <div className="text-sm text-muted-foreground">No matches found.</div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="popular" className="space-y-6">
            <div className="text-sm text-muted-foreground">Try searching for AAPL, MSFT, NVDA, TSLA, AMZN...</div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default StockSelection;
