"use client";

import * as React from "react";
import { Check, ChevronsUpDown, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { searchFunds, searchInFundsList, FundOption } from "@/lib/services/fund-list";
import { getFundsWithCache, refreshFundsFromAMFI, getCacheDate } from "@/lib/hooks/fund-cache";

interface FundSearchComboboxProps {
  value?: string;
  onSelect: (fund: FundOption) => void;
  disabled?: boolean;
}

export function FundSearchCombobox({
  value,
  onSelect,
  disabled = false,
}: FundSearchComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedFund, setSelectedFund] = React.useState<FundOption | null>(
    null
  );
  const [allFunds, setAllFunds] = React.useState<FundOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [useAPI, setUseAPI] = React.useState(true);
  const [cacheDate, setCacheDate] = React.useState<Date | null>(null);

  // Load funds from API/cache on mount
  React.useEffect(() => {
    const loadFunds = async () => {
      setLoading(true);
      try {
        const funds = await getFundsWithCache();
        setAllFunds(funds);
        setUseAPI(true);
        setCacheDate(getCacheDate());
        console.log(`Loaded ${funds.length} funds from API`);
      } catch (error) {
        console.error("Failed to load funds from API, using local list:", error);
        setUseAPI(false);
        setAllFunds([]);
      } finally {
        setLoading(false);
      }
    };

    loadFunds();
  }, []);

  // Search in funds
  const funds = React.useMemo(() => {
    if (loading) {
      return [];
    }

    // If API loaded successfully, search in API results
    if (useAPI && allFunds.length > 0) {
      return searchInFundsList(searchQuery, allFunds);
    }

    // Fallback to local list
    return searchFunds(searchQuery);
  }, [searchQuery, allFunds, useAPI, loading]);

  const handleSelect = (fund: FundOption) => {
    setSelectedFund(fund);
    onSelect(fund);
    setOpen(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const funds = await refreshFundsFromAMFI();
      setAllFunds(funds);
      setUseAPI(true);
      setCacheDate(new Date());
      console.log(`Refreshed ${funds.length} funds from AMFI`);
    } catch (error) {
      console.error("Failed to refresh funds:", error);
      alert("Failed to refresh fund list. Please try again later.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled || loading}
          >
            {loading ? (
              <span className="text-gray-500">Loading funds...</span>
            ) : selectedFund ? (
              <span className="truncate">{selectedFund.schemeName}</span>
            ) : (
              <span className="text-gray-500">Search and select a fund...</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[500px] p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search by fund name, AMC, or category..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>
                {loading
                  ? "Loading funds..."
                  : "No funds found. Try a different search."}
              </CommandEmpty>
              <CommandGroup heading={useAPI ? `All Mutual Funds (${allFunds.length})` : "Popular Funds"}>
                {funds.map((fund) => (
                  <CommandItem
                    key={fund.schemeCode}
                    value={fund.schemeName}
                    onSelect={() => handleSelect(fund)}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedFund?.schemeCode === fund.schemeCode
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-medium truncate">{fund.schemeName}</span>
                      <span className="text-xs text-gray-500 truncate">
                        {fund.category} • Code: {fund.schemeCode}
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Fund source indicator and refresh button */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          {useAPI ? (
            <>
              <span className="text-green-600 font-medium">
                ✓ AMFI API ({allFunds.length.toLocaleString()} funds)
              </span>
              {cacheDate && (
                <span>
                  • Updated: {cacheDate.toLocaleDateString()} at {cacheDate.toLocaleTimeString()}
                </span>
              )}
            </>
          ) : (
            <span className="text-orange-600">
              Using local list (100 funds)
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="h-7 px-2 text-xs"
        >
          <RefreshCw className={cn("h-3 w-3 mr-1", refreshing && "animate-spin")} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>
    </div>
  );
}
