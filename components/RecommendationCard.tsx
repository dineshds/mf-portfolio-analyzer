"use client";

import { Recommendation, RecommendationType } from "@/types/portfolio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  PlusCircle,
  ArrowRightLeft,
  X,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import { getValueResearchLink } from "@/lib/utils/external-links";

interface RecommendationCardProps {
  recommendation: Recommendation;
  onDismiss?: (id: string) => void;
  onAction?: (recommendation: Recommendation) => void;
}

// Get icon and colors based on recommendation type
function getRecommendationStyle(type: RecommendationType) {
  switch (type) {
    case 'over_allocation':
      return {
        icon: TrendingUp,
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        iconColor: 'text-red-500',
        badgeColor: 'bg-red-100 text-red-700',
      };
    case 'under_allocation':
      return {
        icon: TrendingDown,
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        iconColor: 'text-yellow-500',
        badgeColor: 'bg-yellow-100 text-yellow-700',
      };
    case 'missing_category':
      return {
        icon: PlusCircle,
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        iconColor: 'text-blue-500',
        badgeColor: 'bg-blue-100 text-blue-700',
      };
    case 'better_alternative':
      return {
        icon: ArrowRightLeft,
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        iconColor: 'text-purple-500',
        badgeColor: 'bg-purple-100 text-purple-700',
      };
    case 'underperformer_alert':
      return {
        icon: AlertTriangle,
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        iconColor: 'text-orange-500',
        badgeColor: 'bg-orange-100 text-orange-700',
      };
    default:
      return {
        icon: AlertTriangle,
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        iconColor: 'text-gray-500',
        badgeColor: 'bg-gray-100 text-gray-700',
      };
  }
}

function getPriorityBadge(priority: 'high' | 'medium' | 'low') {
  switch (priority) {
    case 'high':
      return <Badge className="bg-red-100 text-red-700 hover:bg-red-100">High Priority</Badge>;
    case 'medium':
      return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Medium</Badge>;
    case 'low':
      return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Low</Badge>;
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.abs(value));
}

export function RecommendationCard({ recommendation, onDismiss, onAction }: RecommendationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const style = getRecommendationStyle(recommendation.type);
  const Icon = style.icon;

  return (
    <Card className={`${style.bgColor} ${style.borderColor} border transition-all hover:shadow-md`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`p-2 rounded-full ${style.bgColor}`}>
            <Icon className={`h-5 w-5 ${style.iconColor}`} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <h3 className="font-semibold text-gray-900">{recommendation.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  {getPriorityBadge(recommendation.priority)}
                  {recommendation.category && (
                    <Badge variant="outline" className="text-xs">
                      {recommendation.category}
                    </Badge>
                  )}
                </div>
              </div>
              {onDismiss && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
                  onClick={() => onDismiss(recommendation.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm mb-3">{recommendation.description}</p>

            {/* Current Fund Info (for alternatives) */}
            {recommendation.currentFund && (
              <div className="mb-3 p-2 bg-white rounded-lg border border-gray-200">
                <p className="text-xs text-gray-500 mb-1">Current Fund</p>
                <p className="font-medium text-gray-900 text-sm truncate">
                  {recommendation.currentFund.name}
                </p>
                <div className="flex items-center gap-3 mt-1 text-sm">
                  <span className={recommendation.currentFund.return1Y >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {recommendation.currentFund.return1Y.toFixed(1)}% return
                  </span>
                  {recommendation.currentFund.alpha !== undefined && (
                    <span className={recommendation.currentFund.alpha >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {recommendation.currentFund.alpha >= 0 ? '+' : ''}{recommendation.currentFund.alpha.toFixed(1)}% alpha
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Suggested Funds */}
            {recommendation.suggestedFunds && recommendation.suggestedFunds.length > 0 && (
              <div className="mb-3">
                <button
                  className="flex items-center gap-1 text-sm font-medium text-gray-700 mb-2"
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  {recommendation.type === 'better_alternative' ? 'Better Alternatives' : 'Suggested Funds'}
                  ({recommendation.suggestedFunds.length})
                </button>

                {expanded && (
                  <div className="space-y-2">
                    {recommendation.suggestedFunds.map((fund, index) => (
                      <div
                        key={fund.code}
                        className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-200"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate">
                            {fund.name}
                          </p>
                          <p className="text-xs text-green-600">
                            {fund.return1Y.toFixed(1)}% 1Y return
                          </p>
                        </div>
                        <a
                          href={getValueResearchLink(fund.code, fund.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 ml-2"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            {recommendation.actionable && onAction && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onAction(recommendation)}
                >
                  {recommendation.type === 'better_alternative' ? 'Compare Funds' : 'Take Action'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// List of recommendation cards with grouping
interface RecommendationListProps {
  recommendations: Recommendation[];
  onDismiss?: (id: string) => void;
  onAction?: (recommendation: Recommendation) => void;
  showEmpty?: boolean;
}

export function RecommendationList({ 
  recommendations, 
  onDismiss, 
  onAction,
  showEmpty = true 
}: RecommendationListProps) {
  if (recommendations.length === 0 && showEmpty) {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="py-8 text-center">
          <div className="text-green-600 mb-2">
            <TrendingUp className="h-8 w-8 mx-auto" />
          </div>
          <h3 className="font-semibold text-green-700">Portfolio Looks Great!</h3>
          <p className="text-green-600 text-sm mt-1">
            No recommendations at this time. Your portfolio is well-balanced.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Group by priority
  const highPriority = recommendations.filter(r => r.priority === 'high');
  const mediumPriority = recommendations.filter(r => r.priority === 'medium');
  const lowPriority = recommendations.filter(r => r.priority === 'low');

  return (
    <div className="space-y-6">
      {/* High Priority */}
      {highPriority.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            High Priority ({highPriority.length})
          </h3>
          <div className="space-y-3">
            {highPriority.map(rec => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onDismiss={onDismiss}
                onAction={onAction}
              />
            ))}
          </div>
        </div>
      )}

      {/* Medium Priority */}
      {mediumPriority.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-yellow-700 mb-3">
            Suggestions ({mediumPriority.length})
          </h3>
          <div className="space-y-3">
            {mediumPriority.map(rec => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onDismiss={onDismiss}
                onAction={onAction}
              />
            ))}
          </div>
        </div>
      )}

      {/* Low Priority */}
      {lowPriority.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-blue-700 mb-3">
            Minor Improvements ({lowPriority.length})
          </h3>
          <div className="space-y-3">
            {lowPriority.map(rec => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onDismiss={onDismiss}
                onAction={onAction}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

