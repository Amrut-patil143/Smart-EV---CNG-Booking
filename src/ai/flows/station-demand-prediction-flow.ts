'use server';
/**
 * @fileOverview A Genkit flow for predicting demand for EV/CNG station slots.
 *
 * - predictStationDemand - A function that handles the station demand prediction process.
 * - StationDemandPredictionInput - The input type for the predictStationDemand function.
 * - StationDemandPredictionOutput - The return type for the predictStationDemand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StationDemandPredictionInputSchema = z.object({
  stationId: z.string().describe('Unique identifier for the station.'),
  stationType: z.enum(['EV', 'CNG', 'BOTH']).describe('The type of station (EV, CNG, or BOTH).'),
  currentCapacity: z.number().int().positive().describe('The current number of available charging/fueling points at the station.'),
  historicalBookings: z.array(
    z.object({
      dateTime: z.string().describe('ISO string format of the booking date and time.'),
      type: z.enum(['EV', 'CNG']).describe('The type of service booked (EV or CNG).'),
      status: z.string().describe('Status of the booking, e.g., "Completed", "Cancelled", "No-show".'),
    })
  ).describe('A list of past booking records to analyze demand patterns.'),
  localEvents: z.array(
    z.string().describe('Description of local events that might influence demand (e.g., "Concert at nearby arena on YYYY-MM-DD").')
  ).describe('Upcoming local events that could affect station demand.'),
  weatherForecast: z.string().describe('Concise weather forecast for the prediction period (e.g., "Heavy rain expected on YYYY-MM-DD" or "Sunny and warm").'),
  predictionPeriodStart: z.string().describe('Start date for the demand prediction period (ISO string).'),
  predictionPeriodEnd: z.string().describe('End date for the demand prediction period (ISO string).'),
});
export type StationDemandPredictionInput = z.infer<typeof StationDemandPredictionInputSchema>;

const StationDemandPredictionOutputSchema = z.object({
  predictions: z.array(
    z.object({
      dateTime: z.string().describe('ISO string format for the predicted slot time.'),
      demandLevel: z.enum(['Very High', 'High', 'Medium', 'Low', 'Very Low']).describe('Predicted demand level for the specific slot.'),
      reasoning: z.string().describe('Brief explanation for the demand prediction.'),
      suggestedAction: z.string().describe('Action to optimize slot utilization (e.g., "Increase price by 15%", "Add 2 slots", "Offer a 10% discount").'),
      suggestedPriceAdjustmentPercentage: z.number().optional().describe('Optional: Suggested percentage adjustment for price (e.g., 15 for +15%, -10 for -10%).'),
      suggestedSlotAdjustmentAbsolute: z.number().optional().describe('Optional: Suggested absolute number of slots to add or remove (e.g., 2 for add 2, -1 for remove 1).'),
    })
  ).describe('A list of demand predictions and suggested actions for various slots within the prediction period.'),
});
export type StationDemandPredictionOutput = z.infer<typeof StationDemandPredictionOutputSchema>;

export async function predictStationDemand(input: StationDemandPredictionInput): Promise<StationDemandPredictionOutput> {
  return stationDemandPredictionFlow(input);
}

const stationDemandPredictionPrompt = ai.definePrompt({
  name: 'stationDemandPredictionPrompt',
  input: {schema: StationDemandPredictionInputSchema},
  output: {schema: StationDemandPredictionOutputSchema},
  prompt: `You are an AI assistant specializing in optimizing station utilization for EV and CNG charging/fueling stations. Your goal is to predict demand for specific time slots and suggest adjustments to slot availability and pricing.

Analyze the following data for station '{{{stationId}}}' (Type: {{{stationType}}}, Current Capacity: {{{currentCapacity}}}):

Historical Bookings (past demand patterns):
{{#each historicalBookings}}
- Date/Time: {{{dateTime}}}, Type: {{{type}}}, Status: {{{status}}}
{{/each}}

Local Events (potential demand drivers):
{{#each localEvents}}
- {{{this}}}
{{/each}}

Weather Forecast (environmental impact):
{{{weatherForecast}}}

Prediction Period: From {{{predictionPeriodStart}}} to {{{predictionPeriodEnd}}}.

Based on this information, predict the demand level for various time slots within the prediction period and provide specific, actionable suggestions for adjusting slot availability and pricing to optimize utilization and revenue.

Consider the following:
- High demand periods: Suggest increasing prices or adding capacity if feasible.
- Low demand periods: Suggest offering discounts or reducing capacity if underutilized.
- Impact of events: Anticipate increased/decreased demand around event times.
- Weather effects: How will weather influence demand? (e.g., rain might reduce demand for outdoor charging, extreme heat might increase demand for AC charging).

Your output MUST be a JSON object conforming to the StationDemandPredictionOutputSchema.`,
});

const stationDemandPredictionFlow = ai.defineFlow(
  {
    name: 'stationDemandPredictionFlow',
    inputSchema: StationDemandPredictionInputSchema,
    outputSchema: StationDemandPredictionOutputSchema,
  },
  async (input) => {
    const {output} = await stationDemandPredictionPrompt(input);
    if (!output) {
      throw new Error('Failed to get a prediction from the AI model.');
    }
    return output;
  }
);
