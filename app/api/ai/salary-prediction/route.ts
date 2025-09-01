import { NextRequest, NextResponse } from 'next/server';
import { salarySlabService } from '@/lib/salary-slab-service';
import { JobParameters } from '@/lib/salary-slab-service';

/**
 * API endpoint for salary slab predictions
 * This allows us to keep the Azure OpenAI API key on the server side
 */
export async function POST(request: NextRequest) {
  try {
    // Parse the job parameters from the request body
    const jobParams: JobParameters = await request.json();
    
    // Validate required fields
    if (!jobParams.title || !jobParams.location || !jobParams.skills || jobParams.skills.length === 0) {
      return NextResponse.json(
        { error: 'Missing required job parameters' },
        { status: 400 }
      );
    }
    
    // Get the salary slab prediction
    const prediction = await salarySlabService.predictSalarySlabs(jobParams);
    
    // Return the prediction
    return NextResponse.json({ 
      prediction,
      source: 'ai'
    });
  } catch (error) {
    console.error('Error in salary prediction API:', error);
    
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get salary prediction' },
      { status: 500 }
    );
  }
}