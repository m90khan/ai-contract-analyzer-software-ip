'use client';
import { useState } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { Field, FieldDescription, FieldLabel } from './ui/field';
import { Input } from './ui/input';

export default function Upload({
  onAnalyze,
  isAnalyzing,
}: {
  isAnalyzing: boolean;
  onAnalyze: any;
}) {
  const [file, setFile] = useState<File | null>(null);

  return (
    <div className='bg-card border rounded-xl shadow-sm p-6 md:p-8'>
      {/* File upload */}
      <div className=' space-y-5 flex flex-col items-end '>
        <div
          className={cn(
            'border-2 border-dashed rounded-lg p-8 text-center transition-colors space-y-4 w-full',
            'hover:border-primary/50 hover:bg-primary/5',
            file ? 'border-primary bg-primary/5' : 'border-border',
          )}
        >
          {/* <input
              type='file'
              accept='application/pdf'
              onChange={(e) => setFile(e.target.files![0])}
            /> */}
          <Field className='max-w-md mx-auto'>
            <FieldLabel htmlFor='picture'>Contract</FieldLabel>
            <Input
              id='picture'
              type='file'
              accept='application/pdf'
              onChange={(e) => setFile(e.target.files![0])}
            />
            <FieldDescription>
              {file ? file.name : 'Upload PDF here (typed or scanned)'}
            </FieldDescription>
          </Field>
        </div>

        <Button
          onClick={() => file && onAnalyze(file)}
          disabled={isAnalyzing}
          className='px-4 py-2 bg-black text-white rounded ml-auto'
        >
          {isAnalyzing ? 'Analyzing' : 'Analyze Contract'}
        </Button>
      </div>
    </div>
  );
}
